const express = require('express');
const router = express.Router();

const ImageController = require('../controllers/image.controller');
const AuthController = require('../controllers/auth.controller');
const { uploadImages, uploadAvatarImages } = require('../config/configCloudinary');


// ----- FOR ADMIN -----
// Get all product images with pagination
router.
    route('/')
    .post(
        uploadImages.array('images', 10),
        ImageController.createImages
    );

router.
    route('/:imageId')
    .patch(
        AuthController.protect,
        AuthController.restrictTo('admin', 'supplier'),
        ImageController.updateImage
    )
    .delete(
        AuthController.protect,
        AuthController.restrictTo('admin', 'supplier'),
        ImageController.deleteImage
    );

router.
    route('/product/:productId')
    .get(ImageController.getProductImagesByProductId)
    .post(
        AuthController.protect,
        AuthController.restrictTo('admin', 'supplier'),
        uploadImages.array('images', 10),
        ImageController.createImages);

router.
    route('/user/:userId')
    .get(ImageController.getImageByUserId);

router.
    route('/refund/:refundId')
    .get(ImageController.getRefundImages);

router.
    route('/user/')
    .post(
        uploadImages.array('images', 10),
        ImageController.createImages
    );


// ----- FOR USER -----
router.
    route('/me/avatar')
    .post(
        AuthController.protect,
        AuthController.restrictTo('user'),
        uploadAvatarImages.single('avatar'),
        ImageController.createAndUpdateAvatarImage
    );

module.exports = router;