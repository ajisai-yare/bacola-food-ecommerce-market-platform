const express = require('express');

const router = express.Router();

const reviewController = require('../controllers/review.controller');
const authController = require('../controllers/auth.controller');

router.
    route('/product')
    .get(authController.protect, authController.restrictTo('user', 'supplier', 'admin'), reviewController.getAllProductReviews);


router.get('/product/:productId',
    reviewController.getAllProductReviews);

router.get('/product/:productId/detail', authController.protect,
    authController.restrictTo('supplier', 'admin'),
    reviewController.getDetailProductReviews);

router.get('/supplier/:supplierId',
    reviewController.getSupplierReviews);

router.get('/me/:targetType/:targetId',
    authController.protect, authController.restrictTo('user'),
    reviewController.getMyReview);

router.
    route('/:targetType/:targetId')
    .post(authController.protect, authController.restrictTo('user'),
        reviewController.createReview);

router.route('/:targetType/:targetId/:reviewId')
    .patch(authController.protect, authController.restrictTo('user', 'supplier', 'admin'),
        reviewController.updateReview)
    .delete(authController.protect, authController.restrictTo('user'),
        reviewController.deleteReview);

module.exports = router;
