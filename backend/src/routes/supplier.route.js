const express = require('express');

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const supplierController = require('../controllers/supplier.controller');
const authController = require('../controllers/auth.controller');
const imageController = require('../controllers/image.controller');
const { uploadAvatarImages } = require('../config/configCloudinary');

const router = express.Router();

router.route('/')
    .get(authController.protect, authController.restrictTo('admin'), supplierController.getAllSuppliers)
    .post(authController.protect, authController.restrictTo('admin'), supplierController.createSupplier);

// 2. Admin phê duyệt nhà cung cấp, cho phép đăng nhập
router.patch('/:supplierId/approve', authController.protect, authController.restrictTo('admin'), supplierController.approveSupplier);

router.patch('/avatar/:supplierId', authController.protect, authController.restrictTo('supplier', 'admin'), uploadAvatarImages.single('avatar'), imageController.createAndUpdateAvatarImage);

router.route('/:supplierId')
    .get(authController.protect, authController.restrictTo('admin', 'supplier'), supplierController.getSupplier)
    .patch(authController.protect, authController.restrictTo('admin', 'supplier'), supplierController.updateSupplier)
    .delete(authController.protect, authController.restrictTo('admin'), supplierController.deleteSupplier);

router.post("/import", authController.protect, authController.restrictTo('admin'), upload.single("file"), supplierController.importItems);

// router.route('/me')
//     .get(authController.protect, authController.restrictTo('supplier'), supplierController.getMe)
//     .patch(authController.protect, authController.restrictTo('supplier'), supplierController.updateMe)
//     .delete(authController.protect, authController.restrictTo('supplier'), supplierController.deleteMe);

module.exports = router;
