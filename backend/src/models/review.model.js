const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    target_type: {
        type: String,
        enum: ["Product", "Supplier"],
        required: true
    },
    target_id: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "target_type",
        required: true
    },
    order_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
    },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true },
    status: { type: String, enum: ["active", "banned"], default: "active" },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
}, { collection: "reviews" });

const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);

module.exports = Review;
