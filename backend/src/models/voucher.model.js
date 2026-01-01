const mongoose = require("mongoose");
const { use } = require("react");

const voucherSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },

    code: { type: String, required: true, unique: true, maxlength: 20 },
    discount_type: {
        type: String,
        enum: ["percent", "amount"],
        required: true
    },
    discount_qty: { type: Number, min: 0 }, // null là không giới hạn số lượng
    used_qty: { type: Number, default: 0, min: 0 },
    discount_value: { type: Number, required: true, min: 0 },
    discount_max_value: { type: Number, min: 0 }, // chỉ áp dụng khi discount_type là percent
    min_order_value: { type: Number, min: 0, default: 0, required: true },
    start_date: { type: Date, required: true },
    end_date: { type: Date, required: true },

    status: {
        type: String,
        enum: ["active", "expired", "disabled"],
        default: "active"
    },
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
    updated_at: { type: Date, default: Date.now },
    created_at: { type: Date, default: Date.now }
}, { collection: "vouchers" });

const Voucher = mongoose.models.Voucher || mongoose.model('Voucher', voucherSchema);

module.exports = Voucher;
