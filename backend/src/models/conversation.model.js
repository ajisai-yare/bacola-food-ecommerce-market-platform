const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        seller_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: function () {
                return this.type === 'seller';
            },
        },

        type: {
            type: String,
            enum: ['seller', 'ai'],
            default: 'seller',
        },

        last_message: {
            type: String,
        },

        last_message_at: {
            type: Date,
        },
    },
    { timestamps: true, collection: 'conversations' }
);

const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);

module.exports = Conversation;
