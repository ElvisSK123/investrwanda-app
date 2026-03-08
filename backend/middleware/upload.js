const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

const isProduction = process.env.NODE_ENV === 'production';
const cloudName = process.env.CLOUDINARY_CLOUD_NAME || (isProduction ? null : 'dev_cloud_name');
const apiKey = process.env.CLOUDINARY_API_KEY || (isProduction ? null : 'dev_api_key');
const apiSecret = process.env.CLOUDINARY_API_SECRET || (isProduction ? null : 'dev_api_secret');

if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are required in production');
}

// Configure Cloudinary with environment variables
cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret
});

// Setup multer-storage-cloudinary
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'investrwanda_uploads', // The folder inside your Cloudinary where images go
        resource_type: 'auto', // Cloudinary 'auto' detects if it's an image, video, or raw file
        allowedFormats: ['jpg', 'png', 'jpeg', 'webp', 'mp4', 'mov', 'avi', 'mkv', 'pdf', 'doc', 'docx'],
        // transformation: [{ width: 1000, height: 1000, crop: 'limit' }] // Removed to not corrupt non-images
    }
});

const upload = multer({ storage: storage });

module.exports = upload;
