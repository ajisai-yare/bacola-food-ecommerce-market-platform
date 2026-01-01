const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
    {
        _id: {
            type: mongoose.Schema.Types.ObjectId,
            auto: true,
        },
        product_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },

        // Tồn kho thực tế
        stock: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },

        // Số lượng đang được giữ cho đơn hàng
        reserved: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },

        // Số lượng tối thiểu trước khi báo hết hàng
        threshold: {
            type: Number,
            required: true,
            min: 0,
            default: 5,
        },

        // Nhật ký thay đổi tồn kho
        logs: [
            {
                type: {
                    type: String,
                    enum: [
                        "import",
                        "export",
                        "order_reserved",
                        "order_released",
                        "correction",
                    ],
                },
                qty: Number,
                note: String,
                created_at: { type: Date, default: Date.now },
            },
        ],

        updated_at: { type: Date, default: Date.now },
    },
    { collection: "inventory" }
);

// cập nhật thời gian
inventorySchema.pre("save", function (next) {
    this.updated_at = Date.now();
    next();
});

// tồn khả dụng = tồn thực - đang giữ
inventorySchema.virtual("available").get(function () {
    return this.stock - this.reserved;
});

const Inventory =
    mongoose.models.Inventory || mongoose.model("Inventory", inventorySchema);

module.exports = Inventory;
