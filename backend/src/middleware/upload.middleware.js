const multer = require("multer");

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25mb

const upload = multer({
    storage:multer.memoryStorage(),
    fileFilter: (req, file, cb) => {
        const isImage = file.mimetype.startsWith("image/")
        const isVideo = file.mimetype.startsWith("video/")

        if(!isImage && !isVideo){
            cb(new Error("Only image and video uploads are allowed"))
            return
        }

        cb(null, true)
    }
});