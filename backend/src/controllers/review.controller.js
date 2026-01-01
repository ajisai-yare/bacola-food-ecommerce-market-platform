const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const mongoose = require('mongoose');

const Review = require('../models/review.model');
const Image = require('../models/image.model');
const Order = require('../models/order.model');
const Product = require('../models/product.model');

// ----- ONLY ADMIN -----
exports.getAllProductReviews = catchAsync(async (req, res, next) => {
    const reservedKeys = [
        "page",
        "limit",
        "order_by",
        "order_direction",
        "search",
    ];
    const limit = parseInt(req.query.limit) || 100;
    const page = parseInt(req.query.page) || 1;
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "asc" ? 1 : -1;
    const { search } = req.query;

    let filter = {};
    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) {
            filter[key] = req.query[key];
        }
    });
    if (search) {
        filter.comment = { $regex: search, $options: "i" };
    }

    let baseFilter = {
        target_type: "Product",
        ...filter
    };

    // ===== ROLE FILTER =====
    if (req?.user?.role === "supplier") {
        const products = await Product.find(
            { supplier_id: req.user._id },
            "_id"
        );
        baseFilter.target_id = { $in: products.map(p => p._id) };

    } else if (req?.user?.role === "admin") {
        // admin → xem tất cả

    } else {
        // user thường → xem review của 1 product
        baseFilter.target_id = new mongoose.Types.ObjectId(req.params.productId);
    }

    // ===== AGGREGATION PIPELINE =====
    const pipeline = [
        { $match: baseFilter },

        { $sort: { [orderBy]: orderDirection } },
        { $skip: (page - 1) * limit },
        { $limit: limit },

        // ===== USER =====
        {
            $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                as: "user"
            }
        },
        { $unwind: "$user" },
        {
            $project: {
                "user.password": 0,
                "user.role": 0,
                "user.__v": 0
            }
        },

        // ===== USER AVATAR =====
        {
            $lookup: {
                from: "images",
                let: { userId: "$user._id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $eq: ["$user_id", "$$userId"]
                            }
                        }
                    },
                    { $sort: { created_at: -1 } },
                    { $limit: 1 }
                ],
                as: "user_avatar"
            }
        },
        {
            $addFields: {
                "user.avatar": { $arrayElemAt: ["$user_avatar", 0] }
            }
        },
        {
            $project: {
                user_avatar: 0
            }
        },

        // ===== PRODUCT =====
        {
            $lookup: {
                from: "products",
                localField: "target_id",
                foreignField: "_id",
                as: "product"
            }
        },
        { $unwind: "$product" },

        // ===== PRODUCT MAIN IMAGE =====
        {
            $lookup: {
                from: "images",
                let: { productId: "$product._id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$product_id", "$$productId"] },
                                    { $eq: ["$is_main", true] }
                                ]
                            }
                        }
                    },
                    { $limit: 1 }
                ],
                as: "product_image"
            }
        },
        {
            $addFields: {
                product_image: { $arrayElemAt: ["$product_image", 0] }
            }
        }
    ];

    // ===== QUERY SONG SONG =====
    const [reviews, total, ratingStats] = await Promise.all([
        Review.aggregate(pipeline),

        Review.countDocuments(baseFilter),

        Review.aggregate([
            { $match: baseFilter },
            { $group: { _id: "$rating", count: { $sum: 1 } } }
        ])
    ]);

    // ===== RATING SUMMARY =====
    const ratingSummary = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ratingStats.forEach(r => ratingSummary[r._id] = r.count);

    const totalRatings = Object.entries(ratingSummary)
        .reduce((sum, [r, c]) => sum + r * c, 0);

    const totalCount = Object.values(ratingSummary)
        .reduce((sum, c) => sum + c, 0);

    ratingSummary.average = totalCount
        ? (totalRatings / totalCount).toFixed(1)
        : 0;

    // ===== RESPONSE =====
    return res.status(200).json({
        status: "success",
        data: {
            reviews,
            rating_summary: ratingSummary,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page
            }
        }
    });
});

exports.getProductReviews = catchAsync(async (req, res, next) => {
    const limit = parseInt(req.query.limit) || 100;
    const page = parseInt(req.query.page) || 1;
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "asc" ? 1 : -1;
    const { search } = req.query;

    let filter = {};
    if (search) {
        filter.comment = { $regex: search, $options: "i" };
    }

    let baseFilter = {
        target_type: "Product",
        ...filter
    };

    // ===== ROLE FILTER =====
    if (req.user.role === "supplier") {
        const products = await Product.find(
            { supplier_id: req.user._id },
            "_id"
        );
        baseFilter.target_id = { $in: products.map(p => p._id) };

    } else if (req.user.role === "admin") {
        // admin → xem tất cả

    } else {
        // user thường → xem review của 1 product
        baseFilter.target_id = new mongoose.Types.ObjectId(req.params.productId);
    }

    // ===== AGGREGATION PIPELINE =====
    const pipeline = [
        { $match: baseFilter },

        { $sort: { [orderBy]: orderDirection } },
        { $skip: (page - 1) * limit },
        { $limit: limit },

        // ===== USER =====
        {
            $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                as: "user"
            }
        },
        { $unwind: "$user" },
        {
            $project: {
                "user.password": 0,
                "user.role": 0,
                "user.__v": 0
            }
        },

        // ===== USER AVATAR =====
        {
            $lookup: {
                from: "images",
                let: { userId: "$user._id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $eq: ["$user_id", "$$userId"]
                            }
                        }
                    },
                    { $sort: { created_at: -1 } },
                    { $limit: 1 }
                ],
                as: "user_avatar"
            }
        },
        {
            $addFields: {
                "user.avatar": { $arrayElemAt: ["$user_avatar", 0] }
            }
        },
        {
            $project: {
                user_avatar: 0
            }
        },

        // ===== PRODUCT =====
        {
            $lookup: {
                from: "products",
                localField: "target_id",
                foreignField: "_id",
                as: "product"
            }
        },
        { $unwind: "$product" },

        // ===== PRODUCT MAIN IMAGE =====
        {
            $lookup: {
                from: "images",
                let: { productId: "$product._id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$product_id", "$$productId"] },
                                    { $eq: ["$is_main", true] }
                                ]
                            }
                        }
                    },
                    { $limit: 1 }
                ],
                as: "product_image"
            }
        },
        {
            $addFields: {
                product_image: { $arrayElemAt: ["$product_image", 0] }
            }
        }
    ];

    // ===== QUERY SONG SONG =====
    const [reviews, total, ratingStats] = await Promise.all([
        Review.aggregate(pipeline),

        Review.countDocuments(baseFilter),

        Review.aggregate([
            { $match: baseFilter },
            { $group: { _id: "$rating", count: { $sum: 1 } } }
        ])
    ]);

    // ===== RATING SUMMARY =====
    const ratingSummary = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ratingStats.forEach(r => ratingSummary[r._id] = r.count);

    const totalRatings = Object.entries(ratingSummary)
        .reduce((sum, [r, c]) => sum + r * c, 0);

    const totalCount = Object.values(ratingSummary)
        .reduce((sum, c) => sum + c, 0);

    ratingSummary.average = totalCount
        ? (totalRatings / totalCount).toFixed(1)
        : 0;

    // ===== RESPONSE =====
    return res.status(200).json({
        status: "success",
        data: {
            reviews,
            rating_summary: ratingSummary,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page
            }
        }
    });
});

exports.getDetailProductReviews = catchAsync(async (req, res, next) => {
    const limit = parseInt(req.query.limit, 10) || 100;
    const page = parseInt(req.query.page, 10) || 1;
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "asc" ? 1 : -1;
    const { productId } = req.params;
    const { search } = req.query;

    // Search filter
    let filter = {};
    if (search) {
        filter.$or = [{ comment: { $regex: search, $options: "i" } }];
    }

    const baseFilter = {
        target_type: "Product",
        target_id: new mongoose.Types.ObjectId(productId),
        ...filter
    };

    // Fetch reviews + user info
    const [rawReviews, total, ratingStats] = await Promise.all([
        Review.find(baseFilter)
            .sort({ [orderBy]: orderDirection })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate("user_id", "-password -role -__v"), // bỏ password
        Review.countDocuments(baseFilter),
        Review.aggregate([
            { $match: { ...baseFilter } },
            { $group: { _id: "$rating", count: { $sum: 1 } } }
        ])
    ]);

    // Rating summary
    const ratingSummary = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ratingStats.forEach(r => { ratingSummary[r._id] = r.count });

    const totalRatings = Object.entries(ratingSummary)
        .reduce((sum, [rating, count]) => sum + rating * count, 0);

    const totalCount = Object.values(ratingSummary)
        .reduce((sum, count) => sum + count, 0);

    ratingSummary.average = totalCount ? (totalRatings / totalCount).toFixed(1) : 0;


    // 🔥 Lấy ảnh của user cho từng review
    const reviews = await Promise.all(
        rawReviews.map(async (review) => {
            const image = await Image.findOne({ user_id: review.user_id });
            review = review.toObject();
            review.user_id.avatar = image;
            return review;
        })
    );


    // Response
    return res.status(200).json({
        status: "success",
        message:
            reviews.length > 0
                ? "Lấy danh sách đánh giá sản phẩm thành công"
                : "Chưa có đánh giá nào cho sản phẩm này",
        data: {
            reviews,
            rating_summary: ratingSummary,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page
            }
        }
    });
});

exports.getSupplierReviews = catchAsync(async (req, res, next) => {
    const reservedKeys = [
        "page",
        "limit",
        "order_by",
        "order_direction",
        "search",
    ];
    const limit = parseInt(req.query.limit, 10) || 100;
    const page = parseInt(req.query.page, 10) || 1;
    const orderBy = req.query.order_by || '-created_at';
    const orderDirection = req.query.order_direction === 'desc' ? 1 : -1;
    const { supplierId } = req.params;
    const { search } = req.query;
    let filter = {};
    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) filter[key] = req.query[key];
    });
    if (search) {
        filter.$or = [{ comment: { $regex: search, $options: "i" } }];
    }
    const [reviews, total] = await Promise.all([
        Review.find({ target_type: 'Supplier', target_id: supplierId, ...filter })
            .sort({ [orderBy]: orderDirection })
            .skip((page - 1) * limit)
            .limit(limit),
        Review.countDocuments({ target_type: 'Supplier', target_id: supplierId, ...filter })
    ]);
    res.status(200).json({
        status: 'success',
        message: reviews.length > 0 ? "Lấy danh sách đánh giá nhà cung cấp thành công" : "Chưa có đánh giá nào cho nhà cung cấp này",
        data: {
            reviews,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
            },
        }
    });
});

exports.createReview = catchAsync(async (req, res, next) => {
    const { targetType, targetId } = req.params;
    const { comment, rating, orderId } = req.body;
    const userId = req.body.userId ? req.body.userId : req.user._id;

    if (targetType !== 'Product' && targetType !== 'Supplier') {
        return next(new ApiError(400, 'Loại đối tượng không hợp lệ'));
    }

    const existingReview = await Review.findOne({
        user_id: userId,
        target_type: targetType,
        target_id: targetId
    });

    if (existingReview) {
        return next(new ApiError(400, 'Bạn đã đánh giá đối tượng này'));
    }

    const review = await Review.create({
        user_id: userId,
        target_type: targetType,
        target_id: targetId,
        comment,
        rating,
        order_id: req.body.order_id ? new mongoose.Types.ObjectId(req.body.order_id) : null
    });

    const order = await Order.findById(orderId);
    if (order) {
        order.is_reviewed = true;
        order.reviewed_at = Date.now();
        await order.save();
    }
    res.status(201).json({
        status: 'success',
        message: 'Tạo đánh giá thành công',
        data: { review }
    });
});


exports.updateReview = catchAsync(async (req, res, next) => {
    const { reviewId } = req.params;
    const { rating, comment, status } = req.body;
    const { role, _id: userId } = req.user;

    let review;

    // ===== USER =====
    if (role === 'user') {
        review = await Review.findOne({
            _id: reviewId,
            user_id: userId
        });

        if (!review) {
            return next(new ApiError(403, 'Bạn không có quyền chỉnh sửa đánh giá này'));
        }

        // user chỉ sửa rating & comment
        if (rating !== undefined) review.rating = rating;
        if (comment !== undefined) review.comment = comment;
    }

    // ===== SUPPLIER / ADMIN =====
    else if (role === 'supplier' || role === 'admin') {
        review = await Review.findById(reviewId);

        if (!review) {
            return next(new ApiError(404, 'Không tìm thấy đánh giá'));
        }

        // supplier/admin chỉ được đổi status
        if (status) {
            review.status = status;
        }
    }

    // ===== ROLE KHÁC =====
    else {
        return next(new ApiError(403, 'Không có quyền thực hiện thao tác này'));
    }

    review.updated_at = new Date();
    review.updated_by = userId;

    await review.save();

    return res.status(200).json({
        status: 'success',
        message: 'Cập nhật đánh giá thành công',
        data: { review }
    });
});


// Only user who created the review can delete it, other just change status to 'banned'
exports.deleteReview = catchAsync(async (req, res, next) => {
    const { reviewId } = req.params;
    const userId = req.body && req.body.userId ? req.body.userId : req.user._id;
    // Find the review
    const review = await Review.findOneAndDelete({
        _id: reviewId,
        user_id: userId
    });
    if (!review) {
        return next(new ApiError(403, 'Bạn không có quyền xóa đánh giá này hoặc đánh giá không tồn tại'));
    }

    res.status(200).json({
        status: 'success',
        message: "Xóa đánh giá thành công",
    });
});

// -----  USER ------

exports.getMyReview = catchAsync(async (req, res, next) => {
    const { targetType, targetId } = req.params;
    const userId = req.user._id;
    const review = await Review.findOne({
        user_id: userId,
        target_type: targetType,
        target_id: targetId
    });
    if (!review) {
        return next(new ApiError(404, 'Bạn chưa đánh giá đối tượng này'));
    }
    res.status(200).json({
        status: 'success',
        message: "Lấy đánh giá của bạn thành công",
        data: {
            review,
        }
    });
});

