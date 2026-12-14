const { toFile } = require("@imagekit/nodejs");
const ImageKit = require("@imagekit/nodejs");

const ImageKit = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });
