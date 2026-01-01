const mongoose = require("mongoose");

const complainSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    order_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },
    customer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        required: true
    },
    content: { type: String, required: true },
    status: {
        type: String,
        enum: ["pending", "resolved", "rejected"],
        default: "pending"
    },
    created_at: { type: Date, default: Date.now }
}, { collection: "complains" });

const Complain = mongoose.models.Complain || mongoose.model('Complain', complainSchema);

module.exports = Complain;
