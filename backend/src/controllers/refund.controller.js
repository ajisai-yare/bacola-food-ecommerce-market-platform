const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const { io } = require('../../app');

const Refund = require('../models/refund.model');
const Notification = require('../models/notification.model');

const REASON_FAULT_MAP = {
    // seller fault
    product_defect: "seller",
    wrong_product: "seller",
    not_as_described: "seller",
    missing_item: "seller",
    poor_packaging: "seller",

    // buyer fault
    change_mind: "user",
    ordered_wrong: "user",
    refuse_receive: "user",
    no_contact: "user",

    // logistics / platform fault
    lost_in_transit: "delivery",
    damaged_by_carrier: "delivery",
    system_error: "platform",
    payment_error: "platform",

    // force majeure
    force_majeure: "force_majeure",
};


// ----- ONLY ADMIN -----

exports.createRefund = catchAsync(async (req, res, next) => {
    const { reason, note, refund_amount, product_condition, refund_method } = req.body;
    const userId = req.body.userId ? req.body.userId : req.user._id;

    const fault_type = REASON_FAULT_MAP[reason];

    if (!fault_type) {
        return next(new ApiError(400, "Lý do hoàn tiền không hợp lệ"));
    }

    const refundPayload = {
        user_id: userId,
        order_id: req.params.orderId,
        reason,
        refund_amount,
        product_condition,
        refund_method,
        fault_type,
        note,
    };

    console.log("Refund Payload:", refundPayload);

    const refund = await Refund.create(refundPayload);

    if (!refund) {
        return next(new ApiError(400, 'Tạo yêu cầu hoàn tiền thất bại'));
    }

    req.body.status = "returned";
    req.body.userId = userId;
    req.body.refundId = refund._id;
    next();
});

exports.updateRefundStatus = catchAsync(async (req, res, next) => {
    const { refundId } = req.params;
    const { status } = req.body;
    const updateFields = {
        status,
        updated_at: new Date()
    };
    if (status === "approved") {
        updateFields.approved_at = new Date();
    } else if (status === "rejected") {
        updateFields.rejected_at = new Date();
    } else if (status === "refunded") {
        updateFields.refunded_at = new Date();
    }
    const refund = await Refund.findByIdAndUpdate(refundId, updateFields, { new: true, runValidators: true });
    if (!refund) {
        return next(new ApiError(404, 'Cập nhật trạng thái hoàn tiền thất bại, không tìm thấy yêu cầu hoàn tiền'));
    }
    let title, message;
    if (status === "approved") {
        title = 'Yêu cầu hoàn tiền đã được chấp nhận';
        message = 'Yêu cầu hoàn tiền của bạn đã được chấp nhận. Chúng tôi sẽ xử lý trong thời gian sớm nhất.';
    } else if (status === "rejected") {
        title = 'Yêu cầu hoàn tiền bị từ chối';
        message = 'Yêu cầu hoàn tiền của bạn đã bị từ chối. Vui lòng liên hệ bộ phận hỗ trợ để biết thêm chi tiết.';
    } else if (status === "refunded") {
        title = 'Hoàn tiền đã được thực hiện';
        message = 'Hàng đã được hoàn trả và số tiền hoàn tiền đã được chuyển về tài khoản của bạn. Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi.';
    }
    const notificationPayload = {
        user: refund.user_id,
        type: 'refund',
        title,
        message,
        is_read: false,
        fe_url: `/user/order/${refund.order_id}`,
        meta_data: { refund_id: refund._id }
    };
    const notification = await Notification.create(notificationPayload);
    if (!notification) {
        console.error('Tạo thông báo cho người dùng thất bại sau khi cập nhật trạng thái hoàn tiền');
    }
    io.to(refund.user_id.toString()).emit('user:newNotification', notification);
    res.status(200).json({
        status: 'success',
        message: "Cập nhật trạng thái hoàn tiền thành công",
        data: {
            refund
        }
    });
});
