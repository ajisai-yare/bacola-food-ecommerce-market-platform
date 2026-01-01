const Notification = require("../../models/notification.model");
const Message = require("../../models/message.model");
const Conversation = require("../../models/conversation.model");
const { image } = require("pdfkit");

module.exports = (io, socket) => {

    console.log(`Supplier events loaded → ${socket.id}`);


    // ===============================
    // CHAT EVENTS
    // ===============================

    // 1. User join conversation
    socket.on("supplier:joinConversation", (conversationId) => {
        socket.join(conversationId);
    });

    // 2. User gửi tin nhắn
    socket.on("supplier:sendMessage", async (data) => {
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
                sender_role: 'seller',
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
    socket.on("supplier:getMessages", async (conversationId) => {
        const messages = await Message.find({ conversation_id: conversationId }).sort({ createdAt: 1 });
        socket.emit("supplier:messages", { conversationId, messages });
    });

    /// 4. Lấy danh sách conversation của supplier
    socket.on("supplier:getConversations", async () => {
        try {
            const conversations = await Conversation.aggregate([
                // 1️⃣ Conversation của supplier
                {
                    $match: {
                        seller_id: socket.userId,
                    },
                },

                // 2️⃣ Sort mới nhất
                {
                    $sort: {
                        last_message_at: -1,
                    },
                },

                // 3️⃣ Join USER
                {
                    $lookup: {
                        from: "users",
                        localField: "user_id",
                        foreignField: "_id",
                        as: "user",
                    },
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: false, // user BẮT BUỘC phải có
                    },
                },

                // 4️⃣ Join AVATAR
                {
                    $lookup: {
                        from: "images",
                        localField: "user._id",
                        foreignField: "user_id",
                        as: "avatar",
                    },
                },

                // 🔥 QUAN TRỌNG NHẤT
                {
                    $unwind: {
                        path: "$avatar",
                        preserveNullAndEmptyArrays: true, // avatar CÓ / KHÔNG đều được
                    },
                },

                // 5️⃣ Trả dữ liệu cho FE
                {
                    $project: {
                        _id: 1,
                        last_message: 1,
                        last_message_at: 1,
                        user: {
                            _id: "$user._id",
                            username: "$user.username",
                            full_name: "$user.full_name",
                        },
                        avatar: {
                            image_url: "$avatar.image_url",
                        }
                    },
                },
            ]);
            console.log("Supplier conversations fetched:", conversations.length);
            socket.emit("supplier:conversations", conversations);
        } catch (err) {
            console.log("Error fetching supplier conversations:", err.message);
        }
    });






    // ===============================
    // NOTIFICATION (GIỮ NGUYÊN)
    // ===============================

    // 1. Supplier lấy thông báo chưa đọc
    socket.on("supplier:getNotifications", async () => {
        try {
            console.log(`Fetching notifications for supplier ${socket.userId}`);
            const notifications = await Notification.find({
                supplier: socket.userId,
            }).sort({ createdAt: -1 });

            socket.emit("supplier:notifications", notifications);
        } catch (err) {
            console.log("Error fetching notifications:", err.message);
        }
    });

    // 2. Socket khi admin phê duyệt nhà cung cấp
    socket.on("supplier:newSupplierApproved", (notification) => {
        socket.emit("supplier:newSupplierApproved", notification);
    });

    // 3. Đánh dấu tất cả thông báo là đã đọc
    socket.on("supplier:seenNotifications", async () => {
        try {
            await Notification.updateMany(
                { supplier: socket.userId, seen: false },
                { seen: true }
            );
        } catch (err) {
            console.log("Error updating notifications:", err.message);
        }
    });

    // 4. Ping-pong kiểm tra online
    socket.on("supplier:ping", () => {
        socket.emit("supplier:pong");
    });

};
