const mongoose = require("mongoose");

const PriceSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    base_price: { type: Number, required: true },
    discount_price: { type: Number },
    start_date: { type: Date, required: true },
    end_date: { type: Date },
    is_active: { type: Boolean, default: true },
    created_at: { type: Date, default: Date.now },
}, { collection: "prices" });

const Price = mongoose.models.Price || mongoose.model('Price', PriceSchema);

module.exports = Price;
