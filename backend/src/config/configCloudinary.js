const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
require('dotenv').config({ path: '.env' });

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ==================== STORAGE 1: PRODUCT IMAGES ====================
const productStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'groceries/products', // Thư mục lưu ảnh sản phẩm
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        // transformation: [{ width: 800, height: 800, crop: 'limit' }],
    },
});

const uploadImages = multer({ storage: productStorage });

// ==================== STORAGE 2: FRONTEND IMAGES ====================
const frontendStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'groceries/frontend', // Thư mục lưu ảnh FE
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        // transformation: [{ width: 1920, height: 1080, crop: 'limit' }],
    },
});

// ==================== STORAGE 3: REFUND IMAGES ====================
const refundStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'groceries/refund', // Thư mục lưu ảnh hoàn trả
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        // transformation: [{ width: 800, height: 800, crop: 'limit' }],
    },
});

// ==================== STORAGE 4: AVATAR IMAGES ====================
const avatarStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'groceries/avatar', // Thư mục lưu ảnh avatar
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        // transformation: [{ width: 800, height: 800, crop: 'limit' }],
    },
});

const uploadAvatarImages = multer({ storage: avatarStorage });

const uploadRefundImages = multer({ storage: refundStorage });

const uploadFrontendImages = multer({ storage: frontendStorage });

// Export cả bam multer instances
module.exports = {
    cloudinary,
    uploadImages,
    uploadFrontendImages,
    uploadRefundImages,
    uploadAvatarImages
};
