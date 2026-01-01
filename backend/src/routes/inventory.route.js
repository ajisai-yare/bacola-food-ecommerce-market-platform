const express = require('express');

const router = express.Router();

const inventoryController = require('../controllers/inventory.controller');
const authController = require('../controllers/auth.controller');

// Tạo kho hàng cho sản phẩm
router.
    route('/product/:productId')
    .get(authController.protect, authController.restrictTo('admin', 'supplier'), inventoryController.getProductInventory)
    .patch(authController.protect, authController.restrictTo('admin', 'supplier'), inventoryController.updateInventory)
    .post(authController.protect, authController.restrictTo('admin', 'supplier'), inventoryController.createInventory);


router.post('/', inventoryController.createInventory);

module.exports = router;