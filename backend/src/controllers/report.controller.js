const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const mongoose = require('mongoose');

const Report = require('../models/report.model');
const Product = require('../models/product.model');
const User = require('../models/user.model');
const Notification = require('../models/notification.model');

exports.getAllReports = catchAsync(async (req, res, next) => {
    const reservedKeys = [
        "page",
        "limit",
        "order_by",
        "order_direction",
        "search",
    ];

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 1000;
    const search = req.query.search?.trim() || "";
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "desc" ? -1 : 1;

    // ===== BASE FILTER =====
    let matchFilter = {};

    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) {
            matchFilter[key] = req.query[key];
        }
    });

    if (search) {
        matchFilter.$or = [
            { reason: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
        ];
    }

    // supplier chỉ thấy report của mình
    if (req.user.role === "supplier") {
        matchFilter.supplier_id = new mongoose.Types.ObjectId(req.user._id);
    }

    // ===== AGGREGATION PIPELINE =====
    const pipeline = [
        { $match: matchFilter },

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
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
        {
            $project: {
                "user.password": 0,
                "user.role": 0,
                "user.__v": 0,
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
                            $expr: { $eq: ["$user_id", "$$userId"] }
                        }
                    },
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
        { $project: { user_avatar: 0 } },

        // ===== PRODUCT =====
        {
            $lookup: {
                from: "products",
                localField: "product_id",
                foreignField: "_id",
                as: "product"
            }
        },
        { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },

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
                "product.image": { $arrayElemAt: ["$product_image", 0] }
            }
        },
        { $project: { product_image: 0 } },
    ];

    // ===== ADMIN → LẤY SUPPLIER =====
    if (req.user.role === "admin") {
        pipeline.push(
            {
                $lookup: {
                    from: "suppliers",
                    localField: "supplier_id",
                    foreignField: "_id",
                    as: "supplier"
                }
            },
            { $unwind: { path: "$supplier", preserveNullAndEmptyArrays: true } }
        );
    } else {
        // không phải admin → ẩn supplier
        pipeline.push({
            $project: { supplier: 0 }
        });
    }

    // ===== QUERY =====
    const [reports, total] = await Promise.all([
        Report.aggregate(pipeline),
        Report.countDocuments(matchFilter)
    ]);

    // ===== RESPONSE =====
    return res.status(200).json({
        status: "success",
        data: {
            reports,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page
            }
        }
    });
});

exports.createReport = catchAsync(async (req, res, next) => {
    const io = req.app.get('io');
    const productId = req.params.productId;
    const { supplierId, content } = req.body;
    const userId = req.user._id;

    const report = await Report.create({
        user_id: new mongoose.Types.ObjectId(userId),
        product_id: new mongoose.Types.ObjectId(productId),
        supplier_id: new mongoose.Types.ObjectId(supplierId),
        content
    });

    if (!report) {
        return next(new ApiError('Tạo báo cáo thất bại', 500));
    }

    return res.status(201).json({
        status: "success",
        message: "Báo cáo đã được tạo thành công",
        data: {
            report
        }
    });
});

exports.updateReport = catchAsync(async (req, res, next) => {
    const io = req.app.get('io');
    const reportId = req.params.reportId;
    const { status, seller_response } = req.body;

    let updatedData = {
        status,
    };

    if (seller_response && req.user.role === 'supplier') {
        updatedData.seller_response = seller_response;
    }
    const updatedReport = await Report.findByIdAndUpdate(
        reportId,
        updatedData,
        { new: true }
    );
    if (!updatedReport) {
        return next(new ApiError('Cập nhật báo cáo thất bại', 500));
    }

    if (status === 'resolved') {
        // Cập nhật trạng thái sản phẩm
        const product = await Product.findByIdAndUpdate(
            updatedReport.product_id,
            { status: 'discontinued' },
            { new: true }
        );
    }

    if (status === 'in_review') {
        const admin = await User.findOne({ role: 'admin' });
        if (admin) {
            const notificationPayload = {
                user: admin._id,
                type: 'report',
                seen: false,
                title: 'Báo cáo mới cần xem xét',
                message: `Báo cáo từ người bán cần được xem xét: ${updatedReport._id}`,
                fe_url: `/report/${reportId}`,
                metadata: {
                    reportId: updatedReport._id,
                },
            };
            const notification = await Notification.create(notificationPayload);
            console.log('admin: ', admin._id.toString());
            io.to(admin._id.toString()).emit('admin:newNotification', notification);
        }
    } else if (status === 'closed') {
        const notificationPayload = {
            user: updatedReport.user_id,
            type: 'report',
            seen: false,
            title: 'Báo cáo đã được đóng',
            message: `Báo cáo của bạn đã được đóng: ${updatedReport._id}`,
            fe_url: `/report/${reportId}`,
            metadata: {
                reportId: updatedReport._id,
            },
        };
        const notification = await Notification.create(notificationPayload);
        console.log('reporter: ', updatedReport.reporter_id.toString());
        io.to(updatedReport.reporter_id.toString()).emit('reporter:newNotification', notification);
    }

    return res.status(200).json({
        status: "success",
        message: "Cập nhật báo cáo thành công",
        data: {
            report: updatedReport
        }
    });
});

exports.updateReportStatus = catchAsync(async (req, res, next) => {
    const reportId = req.params.reportId;
    const { status } = req.body;

    if (!['open', 'in_review', 'resolved', 'closed'].includes(status)) {
        return next(new ApiError('Trạng thái không hợp lệ', 400));
    }

    const updatedReport = await Report.findByIdAndUpdate(
        reportId,
        { status },
        { new: true }
    );

    if (status === 'closed' && req.body.productStatus === "available") {
        res.status(200).json({
            status: "success",
            message: "Cập nhật trạng thái báo cáo thành công",
            data: {
                report: updatedReport
            }
        });
    }

    next();
});





