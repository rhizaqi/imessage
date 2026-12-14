const { CronJob } = require("cron");
const http = require("node:http");
const https = require("node:https");

//every 14 minutes send a GET request to the health endpoint
const job = new CronJob("*/14 * * * *", function () {
  const base = process.env.FRONTEND_URL;
  if (!base) return;
  const url = new URL("/healt", base).href;
  const client = url.startsWith("http") ? https : http;

  client
    .get(url, (res) => {
      if (res.statusCode === 200) console.log("GET request sent successfully");
      else console.log("GET request failed", res.statusCode);
    })
    .on("error", (err) => ("Error while sending request", err));
});

module.exports = job;
