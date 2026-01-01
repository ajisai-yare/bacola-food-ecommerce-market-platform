const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    report_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Report"
    },
    refund_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Refund"
    },
    public_id: { type: String, maxlength: 512 },
    image_url: { type: String, required: true, maxlength: 512 },
    image_alt: { type: String, maxlength: 255 },
    is_main: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now },
}, { collection: "images" });

const Image = mongoose.models.Image || mongoose.model('Image', imageSchema);

module.exports = Image;