const express = require("express");

const multer = require("multer");

const CategoryController = require("../controllers/category.controller");
const AuthController = require("../controllers/auth.controller");

const router = express.Router();

const upload = multer({ dest: "uploads/" });

router
    .route("/")
    .get(CategoryController.getAllCategories)
    .post(
        AuthController.protect,
        AuthController.restrictTo("admin"),
        CategoryController.createCategory);

router.route('/group')
    .get(CategoryController.getCategoriesGrouped);

router.
    route("/:categoryId")
    .patch(
        AuthController.protect,
        AuthController.restrictTo("admin"),
        CategoryController.updateCategory)
    .delete(
        AuthController.protect,
        AuthController.restrictTo("admin"),
        CategoryController.deleteCategoryById);



router.post("/import", upload.single("file"), CategoryController.importCategories);

module.exports = router;
