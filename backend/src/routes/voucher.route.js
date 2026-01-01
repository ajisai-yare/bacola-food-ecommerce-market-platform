const express = require('express');

const voucherController = require('../controllers/voucher.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.route('/:voucherId')
    .get(authController.protect, authController.restrictTo('admin', 'supplier', 'user'), voucherController.getVoucherById)
    .patch(authController.protect, authController.restrictTo('admin'), voucherController.updateVoucher)
    .delete(authController.protect, authController.restrictTo('admin'), voucherController.deleteVoucher);

router.route('/')
    .get(authController.protect, authController.restrictTo('admin', 'supplier', 'user'), voucherController.getAllVouchers)
    .post(authController.protect, authController.restrictTo('admin'), voucherController.createVoucher);


module.exports = router;
