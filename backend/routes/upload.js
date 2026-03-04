const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');

/**
 * POST /api/upload/images
 * Upload multiple images to Cloudinary
 */
router.post('/images', upload.array('images', 10), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        // Return array of Cloudinary URLs
        const fileUrls = req.files.map(file => ({
            url: file.path, // Cloudinary uses `file.path` for the hotlinked URL
            filename: file.filename,
            size: file.size || 0
        }));

        res.json({
            success: true,
            message: 'Images uploaded successfully',
            files: fileUrls
        });
    } catch (err) {
        console.error('SERVER UPLOAD ERROR:', err);
        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

/**
 * POST /api/upload/documents
 * Upload documents to Cloudinary
 */
router.post('/documents', upload.array('documents', 5), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        // Return array of Cloudinary URLs
        const fileUrls = req.files.map(file => ({
            url: file.path,
            filename: file.originalname,
            size: file.size || 0
        }));

        res.json({
            success: true,
            message: 'Documents uploaded successfully',
            files: fileUrls
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

/**
 * POST /api/upload/videos
 * Upload video for a listing to Cloudinary
 */
router.post('/videos', upload.array('videos', 2), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        // Return array of Cloudinary URLs
        const fileUrls = req.files.map(file => ({
            url: file.path,
            filename: file.originalname || file.filename,
            size: file.size || 0
        }));

        res.json({
            success: true,
            message: 'Video uploaded successfully',
            files: fileUrls
        });
    } catch (err) {
        console.error('SERVER VIDEO UPLOAD ERROR:', err);
        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

/**
 * DELETE /api/upload/:filename
 * Delete an uploaded file
 */
router.delete('/:filename', (req, res) => {
    const { filename } = req.params;
    const fs = require('fs');
    const path = require('path');

    // Check in all directories
    const imagePath = path.join(__dirname, '..', 'uploads/images', filename);
    const docPath = path.join(__dirname, '..', 'uploads/documents', filename);
    const videoPath = path.join(__dirname, '..', 'uploads/videos', filename);

    let filePath = null;
    if (fs.existsSync(imagePath)) {
        filePath = imagePath;
    } else if (fs.existsSync(docPath)) {
        filePath = docPath;
    } else if (fs.existsSync(videoPath)) {
        filePath = videoPath;
    }

    if (!filePath) {
        return res.status(404).json({
            success: false,
            message: 'File not found'
        });
    }

    fs.unlink(filePath, (err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error deleting file'
            });
        }

        res.json({
            success: true,
            message: 'File deleted successfully'
        });
    });
});

module.exports = router;
