const Notification = require("../../models/notification.model");
const Message = require("../../models/message.model");
const Conversation = require("../../models/conversation.model");

module.exports = (io, socket) => {

    console.log(`User events loaded → ${socket.id}`);
    // ===============================
    // CHAT EVENTS
    // ===============================

    // 1. User join conversation
    socket.on("user:joinConversation", (conversationId) => {
        socket.join(conversationId);
    });

    // 2. User gửi tin nhắn
    socket.on("user:sendMessage", async (data) => {
        try {
            const { content, type, seller_id } = data;
            let { conversation_id } = data;

            let conversation;

            // 1️⃣ Tạo conversation nếu chưa có
            if (!conversation_id && type === 'seller') {
                conversation = await Conversation.findOne({
                    user_id: socket.userId,
                    seller_id,
                });

                if (!conversation) {
                    conversation = await Conversation.create({
                        user_id: socket.userId,
                        seller_id,
                        type: 'seller',
                    });
                }

                conversation_id = conversation._id;
            }

            // 2️⃣ Tạo message
            const message = await Message.create({
                conversation_id,
                sender_id: socket.userId,
                sender_role: 'user',
                content,
            });

            await Conversation.findByIdAndUpdate(conversation_id, {
                last_message: content,
                last_message_at: new Date(),
            });

            // 3️⃣ JOIN ROOM + EMIT
            socket.join(conversation_id.toString());
            io.to(conversation_id.toString()).emit("chat:newMessage", message);

            // 4️⃣ TRẢ conversation_id VỀ FE (QUAN TRỌNG)
            socket.emit("chat:conversationReady", {
                conversation_id,
            });

        } catch (err) {
            console.log("User send message error:", err.message);
        }
    });

    // 3. User lấy tin nhắn trong conversation
    socket.on("user:getMessages", async (conversationId) => {
        const messages = await Message.find({ conversation_id: conversationId }).sort({ createdAt: 1 });
        socket.emit("user:messages", { messages });
    });


    // ===============================
    // NOTIFICATION (GIỮ NGUYÊN)
    // ===============================

    // 1. User lấy thông báo chưa đọc
    socket.on("user:getNotifications", async () => {
        try {
            console.log(`Fetching notifications for user ${socket.userId}`);
            const notifications = await Notification.find({
                user: socket.userId,
            }).sort({ createdAt: -1 });

            socket.emit("user:notifications", notifications);
        } catch (err) {
            console.log("Error fetching notifications:", err.message);
        }
    });

    // 3. Đánh dấu tất cả thông báo là đã đọc
    socket.on("user:seenNotifications", async () => {
        try {
            await Notification.updateMany(
                { user: socket.userId, seen: false },
                { seen: true }
            );
        } catch (err) {
            console.log("Error updating notifications:", err.message);
        }
    });

    // 4. Ping-pong kiểm tra online
    socket.on("user:ping", () => {
        socket.emit("user:pong");
    });

};
