const ApiError = require("../utils/error.util");
const catchAsync = require("../utils/catchAsync.util");

const OrderDetail = require("../models/orderdetail.model");
const Notification = require("../models/notification.model");
const Image = require("../models/image.model");

// ----- FOR ADMIN && SYSTEM -----
// Admin have full access to all order details (view, update, delete)
exports.getOrderDetailsByOrderId = catchAsync(async (req, res, next) => {
    let orderDetails = await OrderDetail.find({ order_id: req.params.orderId })
        .populate("product_id", "-__v").lean();

    if (!orderDetails || orderDetails.length === 0) {
        return next(new ApiError(404, "Không tìm thấy chi tiết đơn hàng"));
    }

    // Get images for each product
    for (let detail of orderDetails) {
        const images = await Image.findOne({ product_id: detail.product_id._id, is_main: true }).lean();
        detail.product_id.images = images ? [images] : [];
    }
    let order = req.order;
    order.orderDetails = orderDetails;
    res.status(200).json({
        status: "success",
        message: "Lấy chi tiết đơn hàng thành công",
        results: orderDetails.length,
        data: {
            order
        }
    });
});

// Auto add cart items to order details when creating order
exports.createOrderDetails = catchAsync(async (req, res, next) => {
    const io = req.app.get('io');
    const { orderId } = req.params;
    const { order_details: items, supplier_id } = req.body;

    console.log(req.body);

    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new ApiError(400, "Danh sách sản phẩm không hợp lệ"));
    }

    // Chuẩn bị dữ liệu để insertMany
    const details = items.map(item => ({
        order_id: orderId,
        product_id: item.product_id,
        quantity: item.quantity,
        base_price: item.base_price,
        discount: item.discount || 0
    }));

    //  InsertMany order details
    const createdDetails = await OrderDetail.insertMany(details);

    // Tạo thông báo gửi cho supplier
    const supplierNotificationPayload = {
        type: 'order',
        title: 'Đơn hàng mới cần xử lý',
        message: `Bạn có đơn hàng mới cần xử lý! Mã đơn hàng: ${orderId}. Hãy kiểm tra ngay!`,
        fe_url: `/order/list`,
        user: supplier_id
    };

    // Gửi thông báo rea-time nếu supplier đang online
    try {
        const supplierNotification = await Notification.create(supplierNotificationPayload);
        io.to(supplierNotificationPayload.user.toString()).emit('supplier:newNotification', supplierNotification);
    } catch (err) {
        console.error('Lỗi khi tạo notification cho supplier:', err.message);
    }

    next();
});


// ----- FOR USER -----
// User can only view their own order details
exports.getMyOrderDetails = catchAsync(async (req, res, next) => {
    const orderDetails = await OrderDetail.find({ order_id: req.params.orderId, user_id: req.user.id })
        .populate("product_id", "-__v")
        .populate("order_id", "-__v -user_id -shipping_id -payment_id");

    if (!orderDetails || orderDetails.length === 0) {
        return next(new ApiError(404, "Không tìm thấy chi tiết đơn hàng"));
    }
    res.status(200).json({
        status: "success",
        message: "Lấy chi tiết đơn hàng thành công",
        results: orderDetails.length,
        data: {
            orderDetails: orderDetails
        }
    });
});
