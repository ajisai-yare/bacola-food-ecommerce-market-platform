const express = require('express');

const cartController = require('../controllers/cart.controller');
const cartItemController = require('../controllers/cartitem.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

// All routes after this middleware require authentication
router.use(authController.protect, authController.restrictTo('user', 'admin'));

// ----- FOR ADMIN -----
// Get all carts (admin only)
router
    .route('/all')
    .get(authController.restrictTo('admin'), cartController.getAllCarts);

router
    .route('/:cartId')
    .get(authController.restrictTo('admin'), cartController.getCartById, cartItemController.getCartItemByUserId);

// ----- FOR USER -----
// User only have access to their own cart (create, update, read, clear)
router.post('/ensure', cartController.ensureCartExists);

module.exports = router;


