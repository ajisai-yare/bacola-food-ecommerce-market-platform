const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types .ObjectId, auto: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    supplier_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
    content: { type: String, required: true },
    seller_response: { type: String, default: null },
    status: { type: String, enum: ["open", "in_review", "resolved", "closed"], default: "open" },
}, {
    timestamps: true,
    collection: "reports"
});

const Report = mongoose.models.Report || mongoose.model('Report', reportSchema);

module.exports = Report;
