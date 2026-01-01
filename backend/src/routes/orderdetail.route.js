const express = require('express');

const orderDetailController = require('../controllers/orderdetail.controller');
const cartItemController = require('../controllers/cartitem.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

// All routes after this middleware require authentication

// ----- FOR USER -----
// User only have access to their own cart (create, update, read, clear)
router
    .route('/:orderId')
    .post(authController.protect, authController.restrictTo('user'), orderDetailController.createOrderDetails, cartItemController.clearMyCartItem);

module.exports = router;


