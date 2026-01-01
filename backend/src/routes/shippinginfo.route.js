const express = require('express');

const validate = require('../utils/validate.util');

const shippingInfoController = require('../controllers/shippinginfo.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.use(authController.protect, authController.restrictTo('user', 'admin'));

router.route('/')
    .get(shippingInfoController.getAllShippingInfos
    )
    .post(shippingInfoController.createShippingInfo);

router.
    route('/me/:shippingInfoId')
    .patch(
        authController.protect,
        authController.restrictTo('user'),
        shippingInfoController.updateMyShippingInfo)
    .delete(
        authController.protect,
        authController.restrictTo('user'),
        shippingInfoController.deleteMyShippingInfo);

router.get('/me/default', shippingInfoController.getMyDefaultShippingInfo);

router.
    route('/me')
    .get(
        authController.protect,
        authController.restrictTo('user'),
        shippingInfoController.getMyShippingInfos)
    .post(
        authController.protect,
        authController.restrictTo('user'),
        shippingInfoController.createMyShippingInfo);
module.exports = router;
