const express = require('express');

const paymentController = require('../controllers/payment.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

// All routes after this middleware require authentication
router.use(authController.protect, authController.restrictTo('user', 'supplier'));

// ----- FOR USER -----
// User only have access to their own cart (create, update, read, clear)
router.post('/create/vnpay', paymentController.createPaymentUrl);
router.post('/create/cod', paymentController.createCODPayment);

router.get('/return', paymentController.vnpayReturn);
router.get('/ipn', paymentController.vnpayIPN);

module.exports = router;


