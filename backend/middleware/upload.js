const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary with environment variables or fallback values
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'du6acoifn',
    api_key: process.env.CLOUDINARY_API_KEY || '764861517249128',
    api_secret: process.env.CLOUDINARY_API_SECRET || 'lShWoCbaIndNGxerRexWeIeyfAQ'
});

// Setup multer-storage-cloudinary
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'investrwanda_uploads', // The folder inside your Cloudinary where images go
        allowedFormats: ['jpg', 'png', 'jpeg', 'webp'],
        transformation: [{ width: 1000, height: 1000, crop: 'limit' }] // Resize huge images
    }
});

const upload = multer({ storage: storage });

module.exports = upload;
