const multer = require("multer");
const path = require("path");

// Keep the image in memory; the controller sends it to Cloudinary
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;

    const extname = allowedTypes.test(
        path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, JPEG, PNG and WEBP images are allowed"));
    }
};

const reviewUpload = multer({
    storage,
    limits: {
        fileSize: 4 * 1024 * 1024 // 4MB, Vercel limits requests to about 4.5MB
    },
    fileFilter
});

module.exports = reviewUpload;