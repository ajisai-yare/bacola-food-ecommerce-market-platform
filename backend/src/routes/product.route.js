const express = require('express');

const router = express.Router();

const productController = require('../controllers/product.controller');
const authController = require('../controllers/auth.controller');
const imageController = require('../controllers/image.controller');

router.get('/category/value', productController.getProductsByCategoryValue);
router.get('/category/group-value', productController.getProductsByGroupValue);
router.get('/statistic', authController.protect, authController.restrictTo('admin', 'supplier'), productController.getProductStatistics);


router.get('/search', productController.searchProducts);

router.get('/homepage', productController.getSaleProducts, productController.getNewProducts);

router.
    route('/')
    .get(authController.protect, productController.getAllProducts)
    .post(authController.protect, authController.restrictTo('admin', 'supplier'), productController.createProduct);
router.patch('/:productId/status', authController.protect, authController.restrictTo('admin'), productController.updateProductStatus);

router
    .route('/:productId')
    .get(productController.getProductById)
    .patch(authController.protect, authController.restrictTo('admin', 'supplier'), productController.updateProduct)
    .delete(authController.protect, authController.restrictTo('admin', 'supplier'), productController.deleteProduct);

router.get('/recommended/:supplierId', productController.getProductBySupplier);
router.post('/import', productController.importProducts);


module.exports = router;
