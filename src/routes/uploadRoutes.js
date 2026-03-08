/**
 * Routes — File Uploads.
 * Handles single file uploads and returns the file URL.
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const AppError = require('../utils/AppError');

const router = express.Router();

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    },
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        // Accept most document and image types
        const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb(new AppError('Error: Only images and documents are allowed!', 400));
        }
    },
});

module.exports = (auth) => {
    /**
     * POST /api/upload
     * Returns { success: true, url: string, name: string }
     */
    router.post('/', auth, upload.single('file'), (req, res) => {
        if (!req.file) {
            throw new AppError('No file uploaded', 400);
        }

        const host = req.get('host');
        const protocol = req.protocol;
        const fileUrl = `${protocol}://${host}/${req.file.filename}`;

        res.status(201).json({
            success: true,
            data: {
                url: fileUrl,
                name: req.file.originalname,
                filename: req.file.filename,
            },
        });
    });

    return router;
};
