const catchAsync = require('../utils/catchAsync.util');
const ApiError = require('../utils/error.util');

const Setting = require('../models/setting.model');

exports.getSettings = catchAsync(async (req, res) => {
    const settings = await Setting.findOne();
    res.status(200).json({
        status: 'success',
        data: settings,
    });
});

exports.createSettings = catchAsync(async (req, res) => {
    const settings = await Setting.create(req.body);
    res.status(201).json({
        status: 'success',
        data: settings,
    });
});

exports.updateSettings = catchAsync(async (req, res) => {
    let settings = await Setting.findOne();
    if (!settings) {
        settings = await Setting.create(req.body);
    } else {
        Object.assign(settings, req.body);
        await settings.save();
    }
    res.status(200).json({
        status: 'success',
        data: settings,
    });
});

exports.updateSettingUI = catchAsync(async (req, res) => {
    let settings = await Setting.findOne();
    if (!settings) {
        settings = await Setting.create(req.body);
    } else {
        Object.assign(settings, req.body);
        await settings.save();
    }
    res.status(200).json({
        status: 'success',
        data: settings,
    });
});
