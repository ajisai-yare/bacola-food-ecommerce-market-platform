const express = require('express');

const validate = require('../utils/validate.util');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const userController = require('../controllers/user.controller');
const cartController = require('../controllers/cart.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.
    route('/me')
    .get(
        authController.protect,
        authController.restrictTo('user', 'supplier', 'admin'),
        userController.getMe
    )
    .patch(
        authController.protect,
        authController.restrictTo('user', 'supplier', 'admin'),
        userController.updateMe
    )
    .delete(
        authController.protect,
        authController.restrictTo('user', 'supplier', 'admin'),
        userController.deleteMe
    );


// Only for admin

router.
    route('/').
    get(authController.protect, authController.restrictTo('admin'), userController.getAllUsers)
    .post(authController.protect, authController.restrictTo('admin'), userController.createUser);

router
    .route('/:userId')
    .patch(authController.protect, authController.restrictTo('admin'), userController.updateUser)
    .delete(authController.protect, authController.restrictTo('admin'), userController.deleteUser);


router.get("/statistic", authController.protect, authController.restrictTo('admin'), userController.getUserStatistics);

router.post("/import", authController.protect, authController.restrictTo('admin'), upload.single("file"), userController.importItem);
module.exports = router;
