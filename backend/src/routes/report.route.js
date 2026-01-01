const express = require('express');

const router = express.Router();

const reportController = require('../controllers/report.controller');
const productController = require('../controllers/product.controller');
const authController = require('../controllers/auth.controller');

router.
    route('/product/:productId')
    .post(
        authController.protect,
        authController.restrictTo('user'),
        reportController.createReport
    );
router.patch('/:reportId/:productId', authController.protect, authController.restrictTo('admin'), reportController.updateReportStatus, productController.updateProductStatus);
router.patch('/:reportId', authController.protect, authController.restrictTo('supplier'), reportController.updateReport);

router.
    route('/').
    get(
        authController.protect,
        authController.restrictTo('admin', 'supplier'),
        reportController.getAllReports
    );

module.exports = router;