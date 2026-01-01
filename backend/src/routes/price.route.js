const express = require("express");

const PriceController = require("../controllers/price.controller");
// const AuthController = require("../controllers/auth.controller");

const router = express.Router();


router
    .route("/")
    .get(PriceController.getAllPrices)
    .post(
        PriceController.createPrice);

router.
    route("/:priceId")
    .get(PriceController.getPriceById)
    .patch(
        PriceController.updatePrice)
    .delete(
        PriceController.deletePriceById);

router.
    route("/product/:productId")
    .get(PriceController.getPriceByProductId);

module.exports = router;
