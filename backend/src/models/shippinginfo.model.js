const mongoose = require('mongoose');

const shippingInfoSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    receiver_name: { type: String, required: true, maxlength: 50 },
    phone: { type: String, required: true, maxlength: 10 },
    address: { type: String, required: true },
    is_default: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
}, { collection: "shippinginfo" });

const ShippingInfo = mongoose.models.ShippingInfo || mongoose.model('ShippingInfo', shippingInfoSchema);

module.exports = ShippingInfo;
