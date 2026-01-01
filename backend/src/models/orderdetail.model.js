const mongoose = require("mongoose");

const orderDetailSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    order_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    quantity: { type: Number, required: true, min: 1 },

    base_price: { type: Number, required: true, min: 0 }, // in original currency
    discount: { type: Number, default: 0, min: 0 }, // discount amount
    created_at: { type: Date, default: Date.now },

}, { collection: "orderdetails" });

const OrderDetail = mongoose.models.OrderDetail || mongoose.model('OrderDetail', orderDetailSchema);

module.exports = OrderDetail;
