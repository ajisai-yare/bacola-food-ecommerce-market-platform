const express = require('express');
const settingController = require('../controllers/setting.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.
    route('/')
    .get(settingController.getSettings)
    .post(
        authController.protect,
        authController.restrictTo('admin'),
        settingController.createSettings
    )
    .patch(
        authController.protect,
        authController.restrictTo('admin'),
        settingController.updateSettings
    );

module.exports = router;


