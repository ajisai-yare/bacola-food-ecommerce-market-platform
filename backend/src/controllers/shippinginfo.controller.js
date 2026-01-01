const ApiError = require("../utils/error.util");
const catchAsync = require("../utils/catchAsync.util");

const ShippingInfo = require("../models/shippinginfo.model");

// For admin
exports.getAllShippingInfos = catchAsync(async (req, res) => {
    const { page, limit, order_by, order_direction } = req.query;
    const skip = (page - 1) * limit;

    const shippingInfos = await ShippingInfo
        .find()
        .limit(limit)
        .skip(skip)
        .sort({ [order_by]: order_direction })
        .populate('user_id', '-password -__v -role -status');

    if (!shippingInfos || shippingInfos.length === 0) {
        return new ApiError(404, "Không có thông tin giao hàng nào");
    }

    const totalShippingInfos = await ShippingInfo.countDocuments();

    res.status(200).json({
        status: "success",
        message: "Lấy danh sách thông tin giao hàng thành công",
        results: shippingInfos.length,
        total: totalShippingInfos,
        currentPage: page,
        totalPages: Math.ceil(totalShippingInfos / limit),
        data: {
            shippingInfos: shippingInfos
        }
    });
});

exports.getShippingInfoById = catchAsync(async (req, res, next) => {
    const shippingInfo = await ShippingInfo.findById(req.params.shippingInfoId);
    if (!shippingInfo) {
        return next(new ApiError(404, 'Thông tin giao hàng không tồn tại'));
    }
    res.status(200).json({
        status: 'success',
        message: "Lấy thông tin giao hàng thành công",
        data: {
            shippingInfo: shippingInfo
        }
    });
});

exports.createShippingInfo = catchAsync(async (req, res, next) => {
    // Check if user already has shipping info and is it default?
    const existingDefault = await ShippingInfo.findOne({ user_id: req.params.userId, is_default: true });
    if (existingDefault && req.body.is_default) {
        // If user already has a default shipping info and is trying to create another default, unset the existing one
        existingDefault.is_default = false;
        await existingDefault.save();
    }

    const newShippingInfo = await ShippingInfo.create({
        user_id: req.params.userId,
        ...req.body
    });

    if (!newShippingInfo) {
        return next(new ApiError(500, 'Tạo thông tin giao hàng thất bại'));
    }

    res.status(201).json({
        status: 'success',
        message: "Tạo thông tin giao hàng thành công",
        data: {
            shippingInfo: newShippingInfo
        }
    });
});


exports.updateShippingInfo = catchAsync(async (req, res, next) => {
    const shippingInfo = await ShippingInfo.findById(req.params.shippingInfoId);
    if (!shippingInfo) {
        return next(new ApiError(404, 'Thông tin giao hàng không tồn tại'));
    }
    // If updating to default, unset existing default
    if (req.body.is_default) {
        const existingDefault = await ShippingInfo.findOne({ user_id: req.params.userId, is_default: true });
        if (existingDefault) {
            existingDefault.is_default = false;
            await existingDefault.save();
        } else {
            shippingInfo.is_default = true;
        }
    }

    Object.assign(shippingInfo, req.body);
    await shippingInfo.save();

    if (!shippingInfo) {
        return next(new ApiError(500, 'Cập nhật thông tin giao hàng thất bại'));
    }

    res.status(200).json({
        status: 'success',
        message: "Cập nhật thông tin giao hàng thành công",
        data: {
            shippingInfo: shippingInfo
        }
    });
});
exports.deleteShippingInfo = catchAsync(async (req, res, next) => {
    const deletedShippingInfo = await ShippingInfo.findById(req.params.shippingInfoId);
    if (!deletedShippingInfo) {
        return next(new ApiError(404, 'Thông tin giao hàng không tồn tại'));
    }
    await deletedShippingInfo.remove();
    res.status(200).json({
        status: 'success',
        message: "Xóa thông tin giao hàng thành công",
        data: null
    });
});

// For user
exports.getMyShippingInfos = catchAsync(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const shippingInfos = await ShippingInfo.find({ user_id: req.user._id })
        .limit(limit)
        .skip(skip)
        .sort({ created_at: -1 });

    const total = await ShippingInfo.countDocuments({ user_id: req.user._id });

    res.status(200).json({
        status: 'success',
        message: "Lấy danh sách thông tin giao hàng của tôi thành công",
        data: {
            shippingInfos,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page
            }
        }
    });
});

exports.getMyDefaultShippingInfo = catchAsync(async (req, res, next) => {
    const shippingInfo = await ShippingInfo.findOne({ user_id: req.user._id, is_default: true });
    if (!shippingInfo) {
        return next(new ApiError(404, "Bạn chưa có thông tin giao hàng nào được đặt là mặc định"));
    }
    res.status(200).json({
        status: 'success',
        message: "Lấy thông tin giao hàng mặc định của tôi thành công",
        data: {
            shippingInfo
        }
    });
});

exports.createMyShippingInfo = catchAsync(async (req, res, next) => {
    // Check if user already has shipping info and is it default?
    const existingDefault = await ShippingInfo.findOne({ user_id: req.user._id, is_default: true });
    if (existingDefault && req.body.is_default) {
        // If user already has a default shipping info and is trying to create another default, unset the existing one
        existingDefault.is_default = false;
        await existingDefault.save();
    }

    const shippingInfo = await ShippingInfo.create({
        ...req.body,
        user_id: req.user._id
    });

    res.status(201).json({
        status: 'success',
        message: "Tạo thông tin giao hàng thành công",
        data: {
            shippingInfo
        }
    });
});

exports.updateMyShippingInfo = catchAsync(async (req, res, next) => {
    const { receiver_name, phone, address, is_default } = req.body;

    const defaultShippingInfo = await ShippingInfo.findOne({ user_id: req.user._id, is_default: true });
    if (is_default && defaultShippingInfo && defaultShippingInfo._id.toString() !== req.params.shippingInfoId) {
        defaultShippingInfo.is_default = false;
        await defaultShippingInfo.save();
    }

    const shippingInfo = await ShippingInfo.findByIdAndUpdate(
        req.params.shippingInfoId,
        { receiver_name, phone, address, is_default },
        { new: true, runValidators: true }
    );

    if (!shippingInfo) {
        return next(new ApiError(404, 'Thông tin giao hàng không tồn tại'));
    }
    res.status(200).json({
        status: 'success',
        message: "Cập nhật thông tin giao hàng thành công",
        data: {
            shippingInfo: shippingInfo
        }
    });
});

exports.deleteMyShippingInfo = catchAsync(async (req, res, next) => {

    const deletedShippingInfo = await ShippingInfo.findByIdAndDelete(req.params.shippingInfoId);
    if (!deletedShippingInfo) {
        return next(new ApiError(404, 'Thông tin giao hàng không tồn tại'));
    }

    res.status(200).json({
        status: 'success',
        message: "Xóa thông tin giao hàng thành công",
        data: null
    });
});
