const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    supplier_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Supplier",
        required: true
    },
    category_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true
    },
    name: { type: String, required: true, maxlength: 100 },
    description: { type: String, maxlength: 1000 },
    sold_qty: { type: Number, required: true, min: 0, default: 0 },
    status: { type: String, enum: ["pending", "rejected", "approved", "available", "out_of_stock", "discontinued", "hidden"], default: "pending" },
    approved_at: { type: Date },
    rejected_at: { type: Date },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
}, { collection: "products" });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

module.exports = Product;
