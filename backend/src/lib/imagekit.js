const { toFile } = require("@imagekit/nodejs");
const ImageKit = require("@imagekit/nodejs");

const imagekit = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });

function hasImageKitConfig() {
  return Boolean(process.env.IMAGEKIT_PRIVATE_KEY);
}

// OriginalName= "My Photo (1).png"
// result: "chat-17493000000000-My_Photo__1.png"
// This helper makes a safe, unique filename for upload files.
function createFileName(originalName = "upload") {
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `chat-${Date.now()}-${safeName}`;
}

/**
 * Upload image or video to imagekit
 * @see https://imagekit.io/docs/api-reference/upload-file/upload-file
 */

async function uploadChatMedia(file) {
  const fileName = createFileName(file.originalName);

  const result = await imagekit.files.upload({
    file: await toFile(file.buffer, fileName, { type: file.mimetype }),
    fileName,
    folder: "/chat",
  });

  return result.url;
}

module.exports = { hasImageKitConfig, uploadChatMedia };
