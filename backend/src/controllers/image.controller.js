const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const { filterPayload } = require('../utils/extract.util');
const mongoose = require('mongoose');

const Image = require('../models/image.model');

// ----- FOR ADMIN -----
// Admin get all product images with pagination
exports.getAllProductImages = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    const productImages = await ProductImage.find().skip(skip).limit(limit);
    res.status(200).json({
        status: 'success',
        message: "Lấy danh sách ảnh sản phẩm thành công",
        data: {
            productImages: productImages
        }
    });
});

exports.getRefundImages = catchAsync(async (req, res, next) => {
    const refundImages = await Image.find({ refund_id: new mongoose.Types.ObjectId(req.params.refundId) });
    res.status(200).json({
        status: 'success',
        message: "Lấy danh sách ảnh hoàn trả thành công",
        data: {
            refundImages,
        }
    });
});
// ----- FOR ADMIN AND SUPPLIER -----
// Both admin and supplier create, delete, and set main product images
exports.createImages = catchAsync(async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
        return next(new ApiError(400, 'Vui lòng tải lên ít nhất một ảnh sản phẩm'));
    }

    const productId = req.params.productId;
    const images = req.files.map((file, index) => ({
        product_id: productId || null,
        public_id: file.filename,
        image_url: file.path,
        image_alt: file.originalname,
        is_main: req.body.is_main ? true : productId ? false : index === 0,
    }));
    let createdImages;
    try {
        createdImages = await Image.insertMany(images);
    } catch (error) {
        return next(new ApiError(500, error.message));
    }

    res.status(201).json({
        status: 'success',
        message: "Tải lên ảnh sản phẩm thành công",
        data: {
            productImages: createdImages
        }
    });

});

exports.createUserImage = catchAsync(async (req, res, next) => {
    const filter = filterPayload(req.body, ['user_id', 'image_url', 'is_main']);
    const newImage = new Image.create(filter);
    if (!newImage) {
        return next(new ApiError(400, 'Tạo ảnh người dùng thất bại'));
    }
    res.status(201).json({
        status: 'success',
        message: "Tạo ảnh người dùng thành công",
        data: {
            image: newImage
        }
    });
});

exports.createRefundImages = catchAsync(async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
        return next(new ApiError(400, 'Vui lòng tải lên ít nhất một ảnh hoàn trả'));
    }
    console.log("Refund Id", req.body)
    const imagePayload = req.files.map((file, index) => ({
        refund_id: req.body.refundId || null,
        public_id: file.filename,
        image_url: file.path,
        image_alt: file.originalname,
        is_main: req.body.is_main ? true : index === 0,
    }));

    console.log("Refund Image Payload:", imagePayload);
    await Image.insertMany(imagePayload);

    next();
});


exports.updateImage = catchAsync(async (req, res, next) => {
    const imageId = req.params.imageId;
    if (req.body.is_main && req.body.productId) {
        const existedMainImage = await Image.findOne({ is_main: true, product_id: req.body.productId });
        if (req.body.is_main && existedMainImage) {
            existedMainImage.is_main = false;
            await existedMainImage.save();
        }
    }
    const image = await Image.findByIdAndUpdate(imageId, req.body, { new: true, runValidators: true });
    if (!image) {
        return next(new ApiError(404, 'Cập nhật ảnh thất bại, không tìm thấy ảnh'));
    }
    res.status(200).json({
        status: 'success',
        message: "Cập nhật ảnh thành công",
        data: {
            image
        }
    });
});

exports.deleteImage = catchAsync(async (req, res, next) => {
    const imageId = req.params.imageId;
    const image = await Image.findByIdAndDelete(imageId);
    if (!image) {
        return next(new ApiError(404, 'Xóa ảnh thất bại, không tìm thấy ảnh'));
    }
    res.status(200).json({
        status: 'success',
        message: "Xóa ảnh thành công",
        data: null
    });
});


// ----- FOR ALL USERS -----
// Get all images for a specific product
exports.getProductImagesByProductId = catchAsync(async (req, res, next) => {
    const productImages = await ProductImage.find({ product_id: req.params.productId });
    res.status(200).json({
        status: 'success',
        message: "Lấy danh sách ảnh sản phẩm theo ID sản phẩm thành công",
        data: {
            productImages: productImages
        }
    });
});

exports.getImageByUserId = catchAsync(async (req, res, next) => {
    const images = await Image.findOne({ user_id: req.params.userId });
    res.status(200).json({
        status: 'success',
        message: "Lấy danh sách ảnh người dùng theo ID người dùng thành công",
        data: {
            images: images
        }
    });
});

// Get main image for a specific product
exports.getMainProductImageByProductId = catchAsync(async (req, res, next) => {
    const mainImage = await ProductImage.findOne({ product_id: req.params.productId, is_main: true });
    if (!mainImage) {
        return next(new ApiError(404, 'Ảnh chính của sản phẩm không tìm thấy'));
    }
    res.status(200).json({
        status: 'success',
        message: "Lấy ảnh chính của sản phẩm theo ID sản phẩm thành công",
        data: {
            productImage: mainImage
        }
    });
});

// Get a product image by its ID
exports.getProductImageById = catchAsync(async (req, res, next) => {
    const productImage = await ProductImage.findById(req.params.imageId);
    if (!productImage) {
        return next(new ApiError(404, 'Ảnh sản phẩm không tìm thấy'));
    }
    res.status(200).json({
        status: 'success',
        message: "Lấy ảnh sản phẩm theo ID thành công",
        data: {
            productImage: productImage
        }
    });
});

exports.createAndUpdateAvatarImage = catchAsync(async (req, res, next) => {
    if (!req.file) {
        return next(new ApiError(400, 'Vui lòng tải lên ảnh đại diện'));
    }

    let avatar;
    console.log('User ID from token in avatar upload:', req.user);
    avatar = await Image.findOne({ user_id: req.user._id });
    if (avatar) {
        // Cập nhật ảnh đại diện
        avatar.public_id = req.file.filename;
        avatar.image_url = req.file.path;
        avatar.image_alt = req.file.originalname;
        await avatar.save();
        return res.status(200).json({
            status: 'success',
            message: "Cập nhật ảnh đại diện thành công",
            data: {
                avatar: avatar.image_url
            }
        });
    }

    avatar = new Image({
        user_id: req.user._id,
        public_id: req.file.filename,
        image_url: req.file.path,
        image_alt: req.file.originalname,
        is_main: true
    });
    await avatar.save();

    res.status(201).json({
        status: 'success',
        message: "Tạo ảnh đại diện thành công",
        data: {
            avatar: avatar.image_url
        }
    });
});