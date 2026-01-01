const express = require('express');

const cartItemController = require('../controllers/cartitem.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

// All routes after this middleware require authentication
router.use(authController.protect, authController.restrictTo('user'));

// ----- FOR USER -----
// User only have access to their own cart (create, update, read, clear)
router.delete('/me/item/:cartItemId', cartItemController.deleteMyCartItem);

router.delete('/me', cartItemController.clearMyCartItem);

router.get('/me/checkout', cartItemController.getCartItemsForCheckout);

router
    .route('/me')
    .get(cartItemController.getAllCartItemsByCartId)
    .post(cartItemController.addMyCartItem);

module.exports = router;


