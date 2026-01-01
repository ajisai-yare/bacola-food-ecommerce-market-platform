const express = require('express');

const authController = require('../controllers/auth.controller');
const cartController = require('../controllers/cart.controller');
const router = express.Router();

// For user
router.post('/signup/user', authController.signupUser);
router.post('/login/user', authController.loginUser);
router.post('/signup/supplier', authController.signupSupplier);
router.post('/login/supplier', authController.loginSupplier);
router.post('/login/admin', authController.adminLogin);
router.post('/logout', authController.logout);
router.get('/activate/:token', authController.activateAccount);

module.exports = router;