const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
        type: String,
        enum: ["supplier", "system", "order", "refund", "report", "review", "other"],
        default: "system"
    },
    seen: { type: Boolean, default: false },
    fe_url: { type: String, required: false },
    metadata: { type: Object }, // lưu thêm dữ liệu nếu cần
}, { timestamps: true });

const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

module.exports = Notification;
