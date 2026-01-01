const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const { filterPayload } = require('../utils/extract.util');

const Conversation = require('../models/conversation.model');
const Message = require('../models/message.model');

exports.getConversations = catchAsync(async (req, res, next) => {
    const userId = req.user._id;
    let conversations;
    if (req.user.role === 'user') {
        conversations = await Conversation.find({
            user_id: userId,
        })
            .populate('seller_id', 'display_name')
            .sort({ last_message_at: -1 });
    } else if (req.user.role === 'supplier') {
        conversations = await Conversation.find({
            seller_id: userId,
        })
            .populate('user_id', 'display_name')
            .sort({ last_message_at: -1 });
    } else {
        return next(new ApiError(403, 'Bạn không có quyền truy cập tài nguyên này'));
    }

    res.status(200).json({
        status: 'success',
        message: 'Lấy danh sách cuộc trò chuyện thành công',
        data: {
            conversations,
        },
    });
});

exports.getMessages = catchAsync(async (req, res, next) => {
    const { conversationId } = req.params;

    const messages = await Message.find({
        conversation_id: conversationId,
    }).sort({ createdAt: 1 });

    res.status(200).json({
        status: 'success',
        message: 'Lấy danh sách tin nhắn thành công',
        data: {
            messages,
        },
    });
});

exports.sendMessage = catchAsync(async (req, res, next) => {
    const { conversation_id, content } = req.body;
    const sender_id = req.user._id;
    const sender_role = req.user.role;

    const message = await Message.create({
        conversation_id,
        sender_id,
        sender_role,
        content,
    });

    await Conversation.findByIdAndUpdate(conversation_id, {
        last_message: content,
        last_message_at: new Date(),
    });

    res.status(201).json(
        {
            status: 'success',
            message: 'Gửi tin nhắn thành công',
            data: {
                message,
            },
        }
    );
});
