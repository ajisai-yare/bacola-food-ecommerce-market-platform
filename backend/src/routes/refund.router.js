const express = require('express');

const router = express.Router();

const refundController = require('../controllers/refund.controller');
const ImageController = require('../controllers/image.controller');
const OrderController = require('../controllers/order.controller');
const authController = require('../controllers/auth.controller');

const { uploadRefundImages } = require('../config/configCloudinary');

//
router.
    route('/:orderId')
    .post(
        authController.protect,
        authController.restrictTo('user'),
        uploadRefundImages.array('images', 10),
        refundController.createRefund,
        ImageController.createRefundImages,
        OrderController.updateOrderStatus
    );

router.
    route('/:refundId/status')
    .patch(
        authController.protect,
        authController.restrictTo('supplier'),
        refundController.updateRefundStatus
    );


module.exports = router;
