const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    shipping_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ShippingInfo",
    },
    payment_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Payment",
    },
    supplier_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Supplier",
    },
    order_date: { type: Date, default: Date.now },
    status: {
        type: String,
        enum: ["processing", "paid", "shipping", "delivered", "completed", "cancelled", "returned"],
        default: "processing"
    },
    subtotal: { type: Number, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    shipping_fee: { type: Number, default: 0, min: 0 },
    total_amount: { type: Number, min: 0 },
    voucher_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Voucher"
    },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },

    // Cancel
    cancelled_at: { type: Date },
    cancel_reason: { type: String },
    cancel_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    // Shipping
    paid_at: { type: Date },
    shipped_at: { type: Date },
    delivered_at: { type: Date },
    completed_at: { type: Date },
    completed_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    returned_at: { type: Date },
    returned_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    is_reviewed: { type: Boolean, default: false },
    reviewed_at: { type: Date }
}, { collection: "orders" });

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

module.exports = Order;
