const express = require('express');

const orderController = require('../controllers/order.controller');
const orderDetailController = require('../controllers/orderdetail.controller');
const pdfController = require('../controllers/pdf.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

// ----- FOR USER -----
// User only have access to their own cart (create, update, read, clear)
router.get('/statistics', authController.protect, authController.restrictTo('admin', 'supplier'), orderController.getOrderStatistics);

router
    .route('/')
    .get(authController.protect, authController.restrictTo('user', 'supplier', 'admin'), orderController.getAllOrders)
    .post(authController.protect, authController.restrictTo('user', 'supplier', 'admin'), orderController.createOrder);

router.get('/:orderId/pdf', authController.protect, authController.restrictTo('supplier'), pdfController.exportOrderPDF);
router.get('/me', authController.protect, authController.restrictTo('user', 'supplier', 'admin'), orderController.getOrders);

router.patch('/:orderId/status', authController.protect, authController.restrictTo('admin', 'supplier', 'user'), orderController.updateOrderStatus);

router
    .route('/:orderId')
    .patch(authController.protect, authController.restrictTo('user', 'supplier', 'admin'), orderController.updateOrder)
    .get(authController.protect, authController.restrictTo('user', 'supplier', 'admin'), orderController.getOrderById, orderDetailController.getOrderDetailsByOrderId);

module.exports = router;


