const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    cart_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Cart",
        required: true
    },
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    created_at: { type: Date, default: Date.now }
}, { collection: "cartitems" });

const CartItem = mongoose.models.CartItem || mongoose.model('CartItem', cartItemSchema);

module.exports = CartItem;
