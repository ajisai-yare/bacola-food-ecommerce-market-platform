const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;
// Socket 

const Order = require('../models/order.model');
const OrderDetail = require('../models/orderdetail.model');
const Inventory = require('../models/inventory.model');
const Voucher = require('../models/voucher.model');
const Refund = require('../models/refund.model');
const Notification = require('../models/notification.model');
// ----- FOR ADMIN -----
// Admin have full access to all orders (view, update status, delete
exports.getAllOrders = catchAsync(async (req, res, next) => {
    const reservedKeys = [
        "page",
        "limit",
        "order_by",
        "order_direction",
        "search"
    ];

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const search = req.query.search?.trim() || "";
    const orderBy = req.query.order_by || "order_date";
    const orderDirection = req.query.order_direction === "asc" ? 1 : -1;

    // FILTER BASE
    let filter = {};
    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) filter[key] = req.query[key];
    });

    // Search theo order_id
    if (search) {
        if (mongoose.isValidObjectId(search)) {
            filter._id = new mongoose.Types.ObjectId(search);
        }
    }

    // ROLE FILTER
    if (req.user.role === "user") {
        filter.user_id = req.user._id;
    }

    // Supplier filter sẽ làm ở pipeline


    // ===============================
    // PIPELINE
    // ===============================
    const pipeline = [
        { $match: filter },

        // JOIN USER → chỉ lấy _id + name
        {
            $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                pipeline: [
                    { $project: { _id: 1, username: 1, full_name: 1 } }
                ],
                as: "user"
            }
        },
        { $unwind: "$user" },

        // JOIN SHIPPING INFO
        // JOIN SHIPPING INFO (ĐẶT TRƯỚC UNWIND)
        {
            $lookup: {
                from: "shippinginfo",
                localField: "shipping_id",
                foreignField: "_id",
                as: "shipping"
            }
        },
        {
            $unwind: {
                path: "$shipping",
                preserveNullAndEmptyArrays: true
            }
        },

        // JOIN PAYMENT (nếu có)
        {
            $lookup: {
                from: "payments",
                localField: "payment_id",
                foreignField: "_id",
                as: "payment"
            }
        },
        { $unwind: { path: "$payment", preserveNullAndEmptyArrays: true } },

        // JOIN VOUCHER (nếu có)
        {
            $lookup: {
                from: "vouchers",
                localField: "voucher_id",
                foreignField: "_id",
                as: "voucher"
            }
        },
        { $unwind: { path: "$voucher", preserveNullAndEmptyArrays: true } },

        // JOIN ORDER DETAILS
        {
            $lookup: {
                from: "orderdetails",
                localField: "_id",
                foreignField: "order_id",
                as: "order_details"
            }
        },

        // TÁCH ORDER_DETAILS để JOIN PRODUCT
        { $unwind: "$order_details" },
        // ===============================
        // ===============================
        // REFUND
        // ===============================
        {
            $lookup: {
                from: "refunds",
                localField: "_id",
                foreignField: "order_id",
                as: "refund"
            }
        },
        {
            $unwind: {
                path: "$refund",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $lookup: {
                from: "images",
                let: { rid: "$refund._id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $eq: ["$refund_id", "$$rid"]
                            }
                        }
                    }
                ],
                as: "refund.images"
            }
        },
        {
            $addFields: {
                refund: {
                    $cond: {
                        if: { $eq: [req.user.role, "supplier"] },
                        then: "$refund",
                        else: {
                            $cond: {
                                if: { $eq: [req.user.role, "user"] },
                                then: {
                                    status: "$refund.status"
                                },
                                else: "$$REMOVE"
                            }
                        }
                    }
                }
            }
        },

        // JOIN PRODUCT → chỉ lấy field cần thiết
        {
            $lookup: {
                from: "products",
                localField: "order_details.product_id",
                foreignField: "_id",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            name: 1,
                            supplier_id: 1,
                            category_id: 1
                        }
                    }
                ],
                as: "order_details.product"
            }
        },
        { $unwind: "$order_details.product" },

        // JOIN IMAGE
        {
            $lookup: {
                from: "images",
                let: { pid: "$order_details.product._id" },
                pipeline: [
                    { $match: { $expr: { $eq: ["$product_id", "$$pid"] } } },
                ],
                as: "order_details.product.images"
            }
        },

        // SUPPLIER FILTER
        ...(req.user.role === "supplier"
            ? [{
                $match: {
                    "order_details.product.supplier_id": req.user._id
                }
            }]
            : []),

        // GROUP LẠI
        {
            $group: {
                _id: "$_id",
                user: { $first: "$user" },
                shipping: { $first: "$shipping" },
                payment: { $first: "$payment" },
                voucher: { $first: "$voucher" },
                status: { $first: "$status" },
                order_date: { $first: "$order_date" },
                subtotal: { $first: "$subtotal" },
                discount: { $first: "$discount" },
                shipping_fee: { $first: "$shipping_fee" },
                total_amount: { $first: "$total_amount" },
                order_details: { $push: "$order_details" },
                created_at: { $first: "$created_at" },
                updated_at: { $first: "$updated_at" },
                cancelled_at: { $first: "$cancelled_at" },
                cancel_reason: { $first: "$cancel_reason" },
                cancel_by: { $first: "$cancel_by" },
                paid_at: { $first: "$paid_at" },
                shipped_at: { $first: "$shipped_at" },
                delivered_at: { $first: "$delivered_at" },
                completed_at: { $first: "$completed_at" },
                completed_by: { $first: "$completed_by" },
                returned_at: { $first: "$returned_at" },
                returned_by: { $first: "$returned_by" },
                refund: { $first: "$refund" }
            }
        },

        { $sort: { [orderBy]: orderDirection } },
        { $skip: (page - 1) * limit },
        { $limit: limit }
    ];


    const orders = await Order.aggregate(pipeline);

    return res.status(200).json({
        status: "success",
        message: "Lấy danh sách đơn hàng thành công",
        data: {
            orders,
            pagination: {
                total: orders.length,
                totalPages: Math.ceil(orders.length / limit),
                currentPage: page
            }
        }
    });
});

exports.getOrderById = catchAsync(async (req, res, next) => {
    const order = await Order.findById(req.params.orderId)
        .populate('user_id', '_id name email')
        .populate('shipping_id')
        .populate('payment_id')
        .populate('voucher_id')
        .populate('supplier_id', '_id display_name store_name')
        .lean();

    if (!order) {
        return next(new ApiError('Order not found', 404));
    }

    if (order.status === 'returned') {
        const refund = await Refund.findOne({ order_id: order._id });
        order.refund_id = refund;
    }

    req.order = order;
    next();
});


exports.deleteOrder = catchAsync(async (req, res, next) => {
    const order = await Order.findByIdAndDelete(req.params.orderId);
    if (!order) {
        return next(new ApiError(404, 'Không tìm thấy đơn hàng'));
    }
    // Xóa các OrderDetail thuộc Order này
    res.status(200).json({
        status: 'success',
        message: "Xóa đơn hàng thành công",
        data: null
    });
});

exports.getOrders = catchAsync(async (req, res, next) => {
    const userId = req.body?.userId ? req.body.userId : req.user._id;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const orderBy = req.query.order_by || 'order_date';
    const orderDirection = req.query.order_direction === 'desc' ? -1 : 1;

    const matchCondition = { user_id: new ObjectId(userId) };

    const orders = await Order.aggregate([
        { $match: matchCondition },

        // Sort
        { $sort: { [orderBy]: orderDirection } },

        // Paging
        { $skip: skip },
        { $limit: limit },

        // Lookup supplier
        {
            $lookup: {
                from: "suppliers",
                localField: "supplier_id",
                foreignField: "_id",
                as: "supplier"
            }
        },
        {
            $addFields: {
                supplier: { $arrayElemAt: ["$supplier", 0] }
            }
        },

        // Lookup order_details
        {
            $lookup: {
                from: "orderdetails",
                localField: "_id",
                foreignField: "order_id",
                as: "order_details"
            }
        },

        // Lookup product + image cho từng order_details
        {
            $unwind: {
                path: "$order_details",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $lookup: {
                from: "products",
                localField: "order_details.product_id",
                foreignField: "_id",
                as: "order_details.product"
            }
        },
        {
            $addFields: {
                "order_details.product": {
                    $arrayElemAt: ["$order_details.product", 0]
                }
            }
        },

        // Lookup main image
        {
            $lookup: {
                from: "images",
                let: { pid: "$order_details.product._id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$product_id", "$$pid"] },
                                    { $eq: ["$is_main", true] }
                                ]
                            }
                        }
                    },
                    { $limit: 1 }
                ],
                as: "order_details.image"
            }
        },
        {
            $addFields: {
                "order_details.image": {
                    $arrayElemAt: ["$order_details.image", 0]
                }
            }
        },

        // Gom lại order_details sau khi unwind
        {
            $group: {
                _id: "$_id",
                doc: { $first: "$$ROOT" },
                order_details: { $push: "$order_details" }
            }
        },

        // Đưa order_details vào doc
        {
            $addFields: {
                "doc.order_details": "$order_details"
            }
        },

        {
            $replaceRoot: { newRoot: "$doc" }
        }
    ]);

    // COUNT TOTAL ORDERS
    const totalOrders = await Order.countDocuments(matchCondition);

    return res.status(200).json({
        status: 'success',
        message: "Lấy danh sách đơn hàng thành công",
        data: {
            orders,
            pagination: { total: totalOrders, page, limit }
        }
    });
});


exports.createOrder = catchAsync(async (req, res, next) => {
    const { supplier_id, payment_id, shipping_id, subtotal, discount, shipping_fee, total_amount, voucher_id } = req.body;
    const userId = req.body?.userId ? req.body.userId : req.user._id;
    const order = await Order.create({ user_id: userId, supplier_id, payment_id, shipping_id, subtotal, discount, shipping_fee, total_amount, voucher_id });

    if (voucher_id) {
        await Voucher.findByIdAndUpdate(voucher_id, { $inc: { used_qty: 1 } }, { new: true });
    }

    res.status(201).json({
        status: 'success',
        message: "Tạo đơn hàng thành công",
        data: {
            order
        }
    });
});

exports.updateOrder = catchAsync(async (req, res, next) => {
    const { user_id, shipping_id, payment_id, status, subtotal, discount, shipping_fee, total_amount, voucher_id } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.orderId, {
        user_id,
        shipping_id,
        payment_id,
        status,
        subtotal,
        discount,
        shipping_fee,
        total_amount,
        voucher_id,
        order_date: Date.now()
    }, { new: true, runValidators: true });
    if (!order) {
        return next(new ApiError(404, 'Không tìm thấy đơn hàng'));
    }
    // If voucher is applied, increase its used quantity by 1
    if (voucher_id) {
        await Voucher.findByIdAndUpdate(voucher_id, { $inc: { used_qty: 1 } }, { new: true });
    }

    res.status(200).json({
        status: 'success',
        message: "Cập nhật đơn hàng thành công",
        data: {
            order
        }
    });
});

exports.updateOrderStatus = catchAsync(async (req, res, next) => {
    const io = req.app.get('io');
    const { status, cancel_reason } = req.body;
    const orderId = req.params.orderId;

    // Role check
    if ((status === 'paid' || status === 'shipping' || status === 'delivered')
        && !(req.user.role === 'supplier')) {
        return next(new ApiError(403, 'Bạn không có quyền cập nhật trạng thái này'));
    }

    const updateOrder = await Order.findById(orderId);

    // Tạo object updates
    const updates = { status };
    let userNotificationPayload;
    let supplierNotificationPayload;

    // Thêm thời gian tương ứng nếu cập nhật trạng thái
    if (status === "paid") {
        updates.paid_at = Date.now();
        userNotificationPayload = {
            user: updateOrder.user_id,
            title: "Đơn hàng đã được xác nhận thanh toán COD",
            message: `Đơn hàng #${orderId} của bạn đã được xác nhận thanh toán COD thành công. Chúng tôi sẽ tiến hành xử lý và giao hàng cho bạn sớm nhất có thể.`,
            type: "order",
            fe_url: `/user/order/${orderId}`,
            metadata: { order_id: orderId }
        };
    } else if (status === "shipping") {
        updates.shipped_at = Date.now();
        userNotificationPayload = {
            user: updateOrder.user_id,
            title: "Đơn hàng đã được vận chuyển",
            message: `Đơn hàng #${orderId} của bạn đã được vận chuyển. Vui lòng kiểm tra tình trạng giao hàng.`,
            type: "order",
            fe_url: `/user/order/${orderId}`,
            metadata: { order_id: orderId }
        };
    } else if (status === "delivered") {
        updates.delivered_at = Date.now();
        userNotificationPayload = {
            user: updateOrder.user_id,
            title: "Đơn hàng đã được giao thành công",
            message: `Đơn hàng #${orderId} của bạn đã được giao thành công. Hãy xác nhận đã nhận hàng và để lại đánh giá nhé!`,
            type: "order",
            fe_url: `/user/order/${orderId}`,
            metadata: { order_id: orderId }
        };
    } else if (status === "completed") {
        updates.completed_at = Date.now();
        updates.completed_by = req.user._id;
        userNotificationPayload = {
            user: updateOrder.user_id,
            title: "Đơn hàng đã được hoàn thành",
            message: `Đơn hàng #${orderId} của bạn đã được hoàn thành. Cảm ơn bạn đã tin tưởng và sử dụng dịch vụ của chúng tôi!`,
            type: "order",
            fe_url: `/user/order/${orderId}`,
            metadata: { order_id: orderId }
        };
        supplierNotificationPayload = {
            user: updateOrder.supplier_id,
            title: "Đơn hàng đã được hoàn thành",
            message: `Đơn hàng #${orderId} đã được khách hàng xác nhận hoàn thành. Vui lòng kiểm tra và chuẩn bị xử lý các đơn hàng tiếp theo.`,
            type: "order",
            fe_url: `/order/list`,
            metadata: { order_id: orderId }
        };
    } else if (status === "cancelled") {
        updates.cancelled_at = Date.now();
        updates.cancel_reason = cancel_reason || "";
        updates.cancel_by = req.user._id;
        supplierNotificationPayload = {
            user: updateOrder.supplier_id,
            title: "Đơn hàng đã bị hủy",
            message: `Đơn hàng #${orderId} đã bị hủy. Vui lòng kiểm tra lý do hủy và chuẩn bị xử lý các đơn hàng tiếp theo.`,
            type: "order",
            fe_url: `/order/list`,
            metadata: { order_id: orderId }
        };
        userNotificationPayload = {
            user: updateOrder.user_id,
            title: "Đơn hàng của bạn đã bị hủy",
            message: `Đơn hàng #${orderId} của bạn đã bị hủy người bán hủy. Nếu bạn có bất kỳ thắc mắc nào, vui lòng liên hệ với bộ phận hỗ trợ khách hàng của chúng tôi.`,
            type: "order",
            fe_url: `/user/order/${orderId}`,
            metadata: { order_id: orderId }
        };
    } else if (status === "returned") {
        updates.returned_at = Date.now();
        updates.returned_by = req.body.userId || req.user._id;
        supplierNotificationPayload = {
            user: updateOrder.supplier_id,
            title: "Đơn hàng được yêu cầu hoàn tiền",
            message: `Đơn hàng #${orderId} đã được khách hàng yêu cầu hoàn tiền. Vui lòng kiểm tra và xử lý hoàn tiền theo chính sách của chúng tôi.`,
            type: "order",
            fe_url: `/order/list`,
            metadata: { order_id: orderId }
        };
    }

    const order = await Order.findByIdAndUpdate(
        req.params.orderId,
        updates,
        { new: true, runValidators: true }
    );

    if (!order) {
        return next(new ApiError(404, 'Không tìm thấy đơn hàng'));
    }

    if (order.status === 'paid') {
        const orderDetails = await OrderDetail.find({ order_id: order._id });

        // Cập nhật inventory
        for (let detail of orderDetails) {
            await Inventory.findOneAndUpdate(
                { product_id: detail.product_id },
                {
                    $inc: {
                        stock: -detail.quantity,      // trừ tồn thực
                        reserved: detail.quantity     // tăng số lượng đang giữ
                    },
                    $push: {
                        logs: {
                            type: "order_reserved",
                            qty: detail.quantity,
                            note: `Giữ hàng cho đơn #${orderId}`
                        }
                    }
                },
                { new: true }
            );

        }
    }

    // ===== Notification =====
    if (updateOrder?.user_id && userNotificationPayload?.user) {
        try {
            const userNotification = await Notification.create(userNotificationPayload);

            // Gửi realtime mà không cần kiểm tra online
            io.to(userNotificationPayload.user.toString()).emit('user:newNotification', userNotification);
        } catch (err) {
            console.error('Lỗi khi tạo notification cho user:', err.message);
        }
    }

    if (updateOrder?.supplier_id && supplierNotificationPayload?.user) {
        try {
            const supplierNotification = await Notification.create(supplierNotificationPayload);

            // Gửi realtime mà không cần kiểm tra online
            io.to(supplierNotificationPayload.user.toString()).emit('supplier:newNotification', supplierNotification);
        } catch (err) {
            console.error('Lỗi khi tạo notification cho supplier:', err.message);
        }
    }

    res.status(200).json({
        status: 'success',
        message: "Cập nhật trạng thái đơn hàng thành công",
        data: { order }
    });
});

// Reset lại trạng thái hoàn tiền nếu có lỗi xảy ra trong quá trình hoàn tiền
exports.resetOrderRefund = catchAsync(async (req, res, next) => {
    const order = await Order.findByIdAndUpdate(
        req.params.orderId,
        { status: 'delivered', returned_at: null, returned_by: null },
        { new: true, runValidators: true }
    );

    if (!order) {
        return next(new ApiError(404, 'Không tìm thấy đơn hàng'));
    }

    await Refund.findOneAndDelete({ order_id: req.params.orderId });

    res.status(200).json({
        status: 'success',
        message: "Đặt lại trạng thái hoàn tiền thành công",
        data: { order }
    });
});

exports.getOrderStatistics = catchAsync(async (req, res) => {
    const { type = 'month', year, month } = req.query;

    const baseMatch = {};

    if (req.user.role === 'supplier') {
        baseMatch.supplier_id = new mongoose.Types.ObjectId(req.user._id);
    }

    // ===== DATE RANGE (CURRENT ONLY) =====
    let startDate, endDate;

    const endOfDay = (date) =>
        new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);


    if (type === 'month') {
        startDate = new Date(year, month - 1, 1);
        endDate = endOfDay(new Date(year, month, 0));
    }

    if (type === 'year') {
        startDate = new Date(`${year}-01-01`);
        endDate = endOfDay(new Date(`${year}-12-31`));
    }

    const currentMatch = {
        ...baseMatch,
        order_date: { $gte: startDate, $lte: endDate }
    };

    // ===== GROUP KEY =====
    const groupId =
        type === 'year'
            ? { month: { $month: '$order_date' } }
            : { day: { $dayOfMonth: '$order_date' } };


    const label =
        type === 'year'
            // 📊 Theo năm → mỗi THÁNG
            ? {
                $concat: [
                    {
                        $cond: [
                            { $lt: ['$_id.month', 10] },
                            { $concat: ['0', { $toString: '$_id.month' }] },
                            { $toString: '$_id.month' }
                        ]
                    },
                    '/',
                    year
                ]
            }
            // 📊 Theo tháng → mỗi NGÀY
            : {
                $concat: [
                    {
                        $cond: [
                            { $lt: ['$_id.day', 10] },
                            { $concat: ['0', { $toString: '$_id.day' }] },
                            { $toString: '$_id.day' }
                        ]
                    },
                    '/',
                    {
                        $cond: [
                            { $lt: [month, 10] },
                            { $concat: ['0', { $toString: month }] },
                            { $toString: month }
                        ]
                    },
                    '/',
                    year
                ]
            };


    // ===== CHART: ORDERS =====
    const chart = await Order.aggregate([
        { $match: currentMatch },

        {
            $group: {
                _id: groupId,
                totalOrders: { $sum: 1 },
                cancelledOrders: {
                    $sum: {
                        $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0]
                    }
                }
            }
        },

        {
            $project: {
                _id: 0,
                label,
                totalOrders: 1,
                cancelledOrders: 1
            }
        },

        { $sort: { label: 1 } }
    ]);

    // ===== SUMMARY CURRENT =====
    const summaryAgg = await Order.aggregate([
        { $match: currentMatch },

        {
            $lookup: {
                from: 'refunds',
                localField: '_id',
                foreignField: 'order_id',
                as: 'refunds'
            }
        },

        {
            $group: {
                _id: null,

                totalOrders: { $sum: 1 },

                completedOrders: {
                    $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                },

                returnedOrders: {
                    $sum: { $cond: [{ $eq: ['$status', 'returned'] }, 1, 0] }
                },

                cancelledOrders: {
                    $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
                },

                // Tổng tiền đơn hoàn thành
                completedAmount: {
                    $sum: {
                        $cond: [
                            { $eq: ['$status', 'completed'] },
                            '$total_amount',
                            0
                        ]
                    }
                },

                // Tổng tiền hoàn (chỉ với đơn returned)
                refundAmount: {
                    $sum: {
                        $cond: [
                            { $eq: ['$status', 'returned'] },
                            { $sum: '$refunds.refund_amount' },
                            0
                        ]
                    }
                }
            }
        },

        {
            $addFields: {
                // Doanh thu thực nhận sau khi trừ 7% phí sàn
                netRevenue: {
                    $round: [
                        { $multiply: ['$completedAmount', 0.93] },
                        0
                    ]
                },
                // Phí sàn 7%
                platformFee: {
                    $round: [
                        { $multiply: ['$completedAmount', 0.07] },
                        0
                    ]
                }
            }
        }
    ]);



    const summary = summaryAgg[0] || {
        totalOrders: 0,
        completedOrders: 0,
        returnedOrders: 0,
        cancelledOrders: 0,
        completedAmount: 0,
        refundAmount: 0,
        platformFee: 0,
        netRevenue: 0
    };

    return res.status(200).json({
        status: 'success',
        data: {
            summary,
            chart
        }
    });
});

