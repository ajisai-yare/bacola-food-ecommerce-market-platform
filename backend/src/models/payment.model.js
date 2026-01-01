const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },

    // Thông tin cơ bản
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Số tiền thanh toán
    amount: { type: Number, required: true, min: 0 },

    // Phương thức thanh toán
    method: { type: String, enum: ["cod", "vnpay"], required: true },

    // Trạng thái thanh toán
    status: {
        type: String,
        enum: ["pending", "success", "failed", "refunded", "cancelled"],
        default: "pending"
    },

    // Mã giao dịch từ cổng thanh toán (VNPAY)
    transaction_code: { type: String, unique: true, sparse: true },

    // Thông tin log từ cổng thanh toán (nếu cần)
    vnp_response: { type: Object },   // lưu raw response từ VNPay để tra cứu

    // Thời gian thanh toán
    paid_at: { type: Date },

    // Thời gian tạo giao dịch
    created_at: { type: Date, default: Date.now },

    // Thông tin hoàn tiền
    refund: {
        refunded_at: { type: Date },
        refund_amount: { type: Number },
        refund_reason: { type: String },
        refund_transaction_code: { type: String } // mã giao dịch hoàn tiền
    },

    // Thông tin hủy đơn (nếu người dùng hủy)
    cancelled: {
        cancelled_at: { type: Date },
        cancel_reason: { type: String }
    }
}, { collection: "payments" });

const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);

module.exports = Payment;
