const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
    {
        conversation_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Conversation',
            required: true,
        },

        sender_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: function () {
                return this.sender_role !== 'ai';
            },
        },

        sender_role: {
            type: String,
            enum: ['user', 'seller', 'ai'],
            required: true,
        },

        content: {
            type: String,
            required: true,
        },

        is_read: {
            type: Boolean,
            default: false,
        },
        // Thêm trạng thái đã gửi hoặc thu hồi tin nhắn
        status: {
            type: String,
            enum: ['sent', 'recalled'],
            default: 'sent',
        },
    },
    { timestamps: true, collection: 'messages' }
);

const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);

module.exports = Message;