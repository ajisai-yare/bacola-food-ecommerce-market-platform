const mongoose = require("mongoose");

const RefundSchema = new mongoose.Schema(
    {
        _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
        user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        order_id: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },

        reason: {
            type: String,
            enum: [
                // seller fault
                "product_defect",
                "wrong_product",
                "not_as_described",
                "missing_item",
                "poor_packaging",

                // buyer fault
                "change_mind",
                "ordered_wrong",
                "refuse_receive",
                "no_contact",

                // platform / logistics fault
                "lost_in_transit",
                "damaged_by_carrier",
                "system_error",
                "payment_error",

                // force majeure
                "force_majeure"
            ],
            required: true
        },

        fault_type: {
            type: String,
            enum: ["user", "seller", "delivery", "platform", "force_majeure"],
            required: true,
        },
        note: { type: String },

        refund_amount: { type: Number, required: true },
        refund_method: {
            type: String,
            enum: ["cash", "bank"],
            default: "cash",
        },

        product_condition: {
            type: String,
            enum: ["unused", "opened", "used", "damaged"],
            default: "unused",
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "refunded"],
            default: "pending",
        },
        rejected_at: { type: Date },
        approved_at: { type: Date },
        refunded_at: { type: Date },
        created_at: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

const Refund = mongoose.models.Refund || mongoose.model("Refund", RefundSchema);

module.exports = Refund;
