const express = require('express');
const router = express.Router();
const { uploadImages, uploadDocuments, uploadVideos } = require('../middleware/upload');

// Helper to get full URL
const getFullUrl = (req, path) => {
    const protocol = req.protocol;
    const host = req.get('host');
    return `${protocol}://${host}${path}`;
};

/**
 * POST /api/upload/images
 * Upload multiple images for a listing
 */
router.post('/images', (req, res) => {
    uploadImages(req, res, (err) => {
        if (err) {
            console.error('SERVER UPLOAD ERROR:', err);
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        // Return array of file URLs
        const fileUrls = req.files.map(file => ({
            url: getFullUrl(req, `/uploads/images/${file.filename}`),
            filename: file.filename,
            size: file.size
        }));

        res.json({
            success: true,
            message: 'Images uploaded successfully',
            files: fileUrls
        });
    });
});

/**
 * POST /api/upload/documents
 * Upload documents for a listing
 */
router.post('/documents', (req, res) => {
    uploadDocuments(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        // Return array of file URLs
        const fileUrls = req.files.map(file => ({
            url: getFullUrl(req, `/uploads/documents/${file.filename}`),
            filename: file.originalname,
            size: file.size
        }));

        res.json({
            success: true,
            message: 'Documents uploaded successfully',
            files: fileUrls
        });
    });
});

/**
 * POST /api/upload/videos
 * Upload video for a listing
 */
router.post('/videos', (req, res) => {
    uploadVideos(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        // Return array of file URLs
        const fileUrls = req.files.map(file => ({
            url: getFullUrl(req, `/uploads/videos/${file.filename}`),
            filename: file.originalname,
            size: file.size
        }));

        res.json({
            success: true,
            message: 'Video uploaded successfully',
            files: fileUrls
        });
    });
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
