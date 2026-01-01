const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const { filterPayload } = require('../utils/extract.util');

const Price = require('../models/price.model');

// For admin 
// Get all product prices with pagination and sorting
exports.getAllPrices = catchAsync(async (req, res, next) => {
    const { page, limit, order_by, order_direction } = req.query;
    const skip = (page - 1) * limit;
    const Prices = await Price.find()
        .sort({ [order_by]: order_direction })
        .skip(parseInt(skip))
        .limit(parseInt(limit));
    if (!Prices || Prices.length === 0) {
        return next(new ApiError(404, 'Không tìm thấy giá sản phẩm nào'));
    }
    const totalPrices = await Price.countDocuments();
    res.status(200).json({
        status: 'success',
        message: 'Lấy danh sách giá sản phẩm thành công',
        results: Prices.length,
        total: totalPrices,
        currentPage: page,
        totalPages: Math.ceil(totalPrices / limit),
        data: {
            Prices: Prices
        }
    });
});

// For supplier and admin
// Get product price by ID 
exports.getPriceById = catchAsync(async (req, res, next) => {
    const price = await Price.findById(req.params.PriceId);
    if (!price) {
        return next(new ApiError(404, 'Không tìm thấy giá sản phẩm'));
    }
    res.status(200).json({
        status: 'success',
        message: 'Lấy thông tin giá sản phẩm thành công',
        data: {
            Price: Price
        }
    });
});

exports.getPriceByProductId = catchAsync(async (req, res, next) => {
    const prices = await Price.findOne({ product_id: req.params.productId, is_active: true });
    if (!prices) {
        return next(new ApiError(404, 'Không tìm thấy giá sản phẩm nào'));
    }
    res.status(200).json({
        status: 'success',
        message: 'Lấy giá sản phẩm thành công',
        data: {
            price: prices
        }
    });
});

// Create new product price
exports.createPrice = catchAsync(async (req, res, next) => {
    const filter = filterPayload(req.body, []);
    if (!filter.product_id || !filter.base_price || !filter.start_date) {
        return next(new ApiError(400, 'Thiếu thông tin bắt buộc'));
    }
    const newPrice = await Price.create(filter);
    res.status(201).json({
        status: 'success',
        message: 'Tạo giá sản phẩm mới thành công',
        data: {
            Price: newPrice
        }
    });
});

// Update product price by ID
exports.updatePrice = catchAsync(async (req, res, next) => {
    const filter = filterPayload(req.body, ['product_id', 'base_price', 'start_date', 'end_date', 'is_active']);
    if (!filter.product_id || !filter.base_price || !filter.start_date) {
        return next(new ApiError(400, 'Thiếu thông tin bắt buộc'));
    }
    const updatedPrice = await Price.findByIdAndUpdate(req.params.PriceId, filter, { new: true });
    if (!updatedPrice) {
        return next(new ApiError(404, 'Không tìm thấy giá sản phẩm'));
    }
    res.status(200).json({
        status: 'success',
        message: 'Cập nhật giá sản phẩm thành công',
        data: {
            Price: updatedPrice
        }
    });
});
// Delete product price by ID
exports.deletePriceById = catchAsync(async (req, res, next) => {
    const deletedPrice = await Price.findByIdAndDelete(req.params.PriceId);
    if (!deletedPrice) {
        return next(new ApiError(404, 'Không tìm thấy giá sản phẩm'));
    }
    res.status(204).json({
        status: 'success',
        message: 'Xóa giá sản phẩm thành công',
        data: null
    });
});

// Get active product price by product ID
exports.getActivePriceByProductId = catchAsync(async (req, res, next) => {
    const Price = await Price.findOne({ product_id: req.params.productId, is_active: true });
    if (!Price) {
        return next(new ApiError(404, 'Không tìm thấy giá sản phẩm nào'));
    }
    res.status(200).json({
        status: 'success',
        message: 'Lấy thông tin giá sản phẩm thành công',
        data: {
            Price: Price
        }
    });
});

// Get all product prices by product ID
exports.getAllPricesByProductId = catchAsync(async (req, res, next) => {
    const Prices = await Price.find({ product_id: req.params.productId });
    if (!Prices || Prices.length === 0) {
        return next(new ApiError(404, 'Không tìm thấy giá sản phẩm nào'));
    }
    res.status(200).json({
        status: 'success',
        message: 'Lấy danh sách giá sản phẩm thành công',
        data: {
            Prices: Prices
        }
    });
});

// For all users
// Get active product price by product ID
exports.getActivePriceByProductIdPublic = catchAsync(async (req, res, next) => {
    const Price = await Price.findOne({ product_id: req.params.productId, is_active: true });
    if (!Price) {
        return next(new ApiError(404, 'Không tìm thấy giá sản phẩm nào'));
    }
    res.status(200).json({
        status: 'success',
        message: 'Lấy thông tin giá sản phẩm thành công',
        data: {
            Price: Price
        }
    });
});