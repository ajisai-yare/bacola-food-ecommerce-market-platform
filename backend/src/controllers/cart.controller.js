const ApiError = require('../utils/error.util');
const CatchAsync = require('../utils/catchAsync.util');
const { filterPayload } = require('../utils/extract.util');

const Cart = require('../models/cart.model');

// ----- FOR ADMIN -----
// Admin have full access to all carts

exports.getAllCarts = CatchAsync(async (req, res, next) => {
    const { page, limit, order_by, order_direction } = req.query;
    const skip = (page - 1) * limit;

    const carts = await Cart.find().populate('user', '-password')
        .sort({ [order_by]: order_direction === 'desc' ? -1 : 1 })
        .skip(skip * 1)
        .limit(limit * 1);

    const totalCarts = await Cart.countDocuments();

    if (!carts || carts.length === 0) {
        return next(new ApiError(404, 'Không tìm thấy giỏ hàng nào'));
    }

    res.status(200).json({
        status: 'success',
        message: "Lấy danh sách giỏ hàng thành công",
        total_: totalCarts,
        currentPage: page,
        totalPages: Math.ceil(totalCarts / limit),
        results: carts.length,
        data: {
            carts: carts
        }
    });
});

exports.getCartById = CatchAsync(async (req, res, next) => {
    const cart = await Cart.findById(req.params.id).populate('user', '-password');
    if (!cart) {
        return next(new ApiError('Không tìm thấy giỏ hàng nào', 404));
    }
    res.status(200).json({
        status: 'success',
        message: "Lấy thông tin giỏ hàng thành công",
        data: {
            cart: cart
        }
    });
});

exports.createCart = CatchAsync(async (req, res, next) => {
    const filter = filterPayload(req.body, ['']);

    const existingCart = await Cart.findOne({ user_id: userId });
    if (existingCart) {
        return next(new ApiError('Người dùng đã có giỏ hàng', 400));
    }
    const newCart = await Cart.create(filter);
    if (!newCart) {
        return next(new ApiError('Tạo giỏ hàng thất bại', 400));
    }
    res.status(201).json({
        status: 'success',
        message: "Tạo giỏ hàng thành công",
        data: {
            cart: newCart
        }
    });
});

exports.deleteCart = CatchAsync(async (req, res, next) => {
    const filter = filterPayload(req.params, ['userId']);
    const cart = await Cart.findByIdAndDelete(filter.userId);
    if (!cart) {
        return next(new ApiError('Không tìm thấy giỏ hàng nào', 404));
    }
    res.status(200).json({
        status: 'success',
        message: "Xóa giỏ hàng thành công",
        data: {
            cart: cart
        }
    });
});

// ----- FOR USER -----
// User only have access to their own cart (create, read, delete)

exports.getMyCart = CatchAsync(async (req, res, next) => {
    const cart = await Cart.findOne({ user_id: req.user._id }).populate('user', '-password');
    if (!cart) {
        return next(new ApiError('Không tìm thấy giỏ hàng nào', 404));
    }
    res.status(200).json({
        status: 'success',
        message: "Lấy thông tin giỏ hàng thành công",
        data: {
            cart: cart
        }
    });
});


exports.ensureCartExists = async (req, res, next) => {
    // Lấy user_id từ cookie đã xác thực, kiểm tra nếu chưa có giỏ hàng thì tạo mới
    if (!req.user) return next();

    const existingCart = await Cart.findOne({ user_id: req.user._id });

    let newCart;
    if (!existingCart) {
        try {
            newCart = await Cart.create({ user_id: req.user._id });
        } catch (err) {
            return next(new ApiError('Tạo giỏ hàng thất bại', 500));
        }
    }

    return res.status(200).json({
        status: 'success',
        message: 'Đảm bảo giỏ hàng tồn tại cho người dùng',
        data: {
            cart: existingCart || newCart
        }
    });
}
