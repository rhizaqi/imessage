const express = require("express");
const User = require("../models/user.model.js");
const { verifyWebhook } = require("@clerk/backend/webhooks");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const signingSecret = process.env.CLERK_WEBHOOK_SIGNING_SECRET;

    if (!signingSecret) {
      res.status(503).json({
        message: "Webhook secret is not provided",
      });
      return;
    }

    //clerl's verifier expect a web request with raw body
    const payload = Buffer.isBuffer(req.body)
      ? req.body.toString("utf-8")
      : String(req.body);

    const request = new Request("http://internal/webhooks/clerk", {
      method: "POST",
      headers: new Headers(req.headers),
      body: payload,
    });

    // throws if the signature is wrong or the body was tampered with; only then do we trust event.
    const eventWH = await verifyWebhook(request, { signingSecret });

    if (eventWH.type === "user.created" || eventWH.type === "user.updated") {
      const userWH = eventWH.data;

      const email =
        userWH.email_addresses?.find(
          (e) => e.id === userWH.primary_email_address_id,
        )?.email_address ?? userWH.email_addresses?.[0]?.email_address;

      const fullName =
        [userWH.first_name, userWH.last_name].filter(Boolean).join(" ") ||
        userWH.username ||
        email?.split("@")[0];

      await User.findOneAndUpdate(
        { clerkId: userWH.id },
        { clerkId: userWH.id, email, fullName, profilePict: userWH.image_url },
        { new: true, upsert: true, setDefaultsOnInsert: true },
      );
    }

    if (eventWH.type === "user.deleted") {
      if (eventWH.data.id)
        await User.findOneAndUpdate({ clerkId: eventWH.data.id });
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("Error in clerk webhook:", error);
    res.status(400).json({ message: "Webhook verification failed" });
  }
});

module.exports = router;
