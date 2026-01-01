const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const mongoose = require('mongoose');

const CartItem = require('../models/cartitem.model');
const Cart = require('../models/cart.model');
const Image = require('../models/image.model');
const Price = require('../models/price.model');
const Supplier = require('../models/supplier.model');

exports.getAllCartItemsByCartId = catchAsync(async (req, res, next) => {
    const reservedKeys = ["page", "limit", "order_by", "order_direction", "search", "cart_id"];

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 1000;
    const skip = (page - 1) * limit;

    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "desc" ? -1 : 1;

    const search = req.query.search?.trim() || "";
    const cartId = req.query.cart_id;

    // ---- Dynamic filter ----
    let match = { cart_id: new mongoose.Types.ObjectId(cartId) };

    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) {
            match[key] = req.query[key];
        }
    });

    if (search) {
        match.name = { $regex: search, $options: "i" };
    }

    // ---- Pipeline ----
    const pipeline = [
        { $match: match },

        // Sort trước pagination
        { $sort: { [orderBy]: orderDirection } },

        // Pagination
        { $skip: skip },
        { $limit: limit },

        // JOIN product
        {
            $lookup: {
                from: "products",
                localField: "product_id",
                foreignField: "_id",
                as: "product"
            }
        },
        { $unwind: "$product" },

        // ---- Lấy tất cả images ----
        {
            $lookup: {
                from: "images",
                localField: "product._id",
                foreignField: "product_id",
                as: "images"
            }
        },

        // ---- Lấy latest_price (is_active = true, created_at mới nhất) ----
        {
            $lookup: {
                from: "prices",
                let: { pid: "$product._id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$product_id", "$$pid"] },
                            is_active: true
                        }
                    },
                    { $sort: { created_at: -1 } },
                    { $limit: 1 }
                ],
                as: "latest_price"
            }
        },
        { $unwind: { path: "$latest_price", preserveNullAndEmptyArrays: true } }
    ];

    // ---- Count ----
    const total = await CartItem.countDocuments(match);

    const cartItems = await CartItem.aggregate(pipeline);

    res.status(200).json({
        status: "success",
        message: "Lấy danh sách sản phẩm trong giỏ hàng thành công",
        data: {
            cartItems,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        }
    });
});


exports.getCartItemsForCheckout = catchAsync(async (req, res, next) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 1000;

    let filter;
    if (req.query.cart_id) {
        filter = { cart_id: req.query.cart_id };
    } else {
        const cart = await Cart.findOne({ user_id: req.user._id });
        filter = { cart_id: cart._id };
    }

    // Lấy tổng số cartItems
    const total = await CartItem.countDocuments(filter);

    // Lấy cartItems với product
    const items = await CartItem.find(filter)
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ created_at: -1 })
        .populate('product_id')
        .lean();

    // Thêm image và price
    for (let item of items) {
        item.image = await Image.findOne({ product_id: item.product_id._id, is_main: true }).lean();
        item.price = await Price.findOne({ product_id: item.product_id._id, is_active: true }).lean();
    }

    // Group theo supplier_id, lấy supplier.display_name và supplier_id
    const suppliers = await Supplier.find({ _id: { $in: items.map(item => item.product_id.supplier_id) } }).lean();
    const supplierMap = {};
    for (let supplier of suppliers) {
        supplierMap[supplier._id.toString()] = supplier.display_name;
    }
    for (let item of items) {
        const supplierId = item.product_id.supplier_id.toString();
        item.product_id.supplier_display_name = supplierMap[supplierId] || 'Unknown Supplier';
    }
    const grouped = items.reduce((acc, item) => {
        const supplierId = item.product_id.supplier_id.toString();
        if (!acc[supplierId]) {
            acc[supplierId] = {
                supplier_id: supplierId,
                supplier_display_name: item.product_id.supplier_display_name,
                items: []
            };
        }
        acc[supplierId].items.push(item);
        return acc;
    }, {});

    const cartItems = Object.values(grouped);

    res.status(200).json({
        status: 'success',
        message: "Lấy sản phẩm trong giỏ hàng cho thanh toán thành công",
        data: {
            cartItems,
            pagination: {
                total: total,
                page: page,
                limit: limit,
                pages: Math.ceil(total / limit)
            }
        }
    });
});

exports.getCartItemByUserId = catchAsync(async (req, res, next) => {
    const userId = req.body.userId;
    const cart = await Cart.findOne({ user_id: userId, status: 'active' });
    if (!cart) {
        return next(new ApiError(404, 'Người dùng chưa có giỏ hàng'));
    }
    const cartItems = await CartItem.find({ cart_id: cart._id }).populate('product_id');
    if (!cartItems || cartItems.length === 0) {
        return next(new ApiError(404, 'Không tìm thấy sản phẩm nào trong giỏ hàng'));
    }
    res.status(200).json({
        status: 'success',
        message: "Lấy danh sách sản phẩm trong giỏ hàng thành công",
        data: {
            cartItems: cartItems
        }
    });
});

exports.addMyCartItem = catchAsync(async (req, res, next) => {
    const { cart_id, product_id, quantity } = req.body;
    if (!product_id) {
        return next(new ApiError(400, 'Không có ID sản phẩm'));
    }
    if (quantity !== undefined && quantity < 1) {
        return next(new ApiError(400, 'Số lượng phải lớn hơn hoặc bằng 1'));
    }

    let cartItem = await CartItem.findOne({ cart_id: cart_id, product_id: product_id });
    if (cartItem) {
        cartItem.quantity = quantity;
        await cartItem.save();
        return res.status(200).json({
            status: 'success',
            message: "Cập nhật sản phẩm trong giỏ hàng thành công",
            data: {
                cartItem: cartItem
            }
        });
    } else {
        // Check if product exists
        await CartItem.create({
            cart_id: cart_id,
            product_id: product_id,
            quantity: quantity || 1
        });
    }

    res.status(201).json({
        status: 'success',
        message: "Thêm sản phẩm vào giỏ hàng thành công",
        data: {
            cartItem: cartItem
        }
    });
});

exports.deleteMyCartItem = catchAsync(async (req, res, next) => {
    const cartItemId = req.params.cartItemId;
    await CartItem.findByIdAndDelete(cartItemId);
    res.status(200).json({
        status: 'success',
        message: "Xóa sản phẩm trong giỏ hàng thành công",
    });
});

exports.clearMyCartItem = catchAsync(async (req, res, next) => {
    console.log('Clearing cart items for user:', req.user);
    const cart = await Cart.findOne({ user_id: req.user._id });
    console.log('Found cart:', cart);
    if (!cart) {
        return next(new ApiError(404, 'Người dùng chưa có giỏ hàng'));
    }
    await CartItem.deleteMany({ cart_id: cart._id });
    return res.status(200).json({
        status: 'success',
        message: "Xóa sản phẩm trong giỏ hàng thành công",
    });
});
