const Notification = require("../../models/notification.model");

module.exports = (io, socket) => {

    console.log(`Admin events loaded → ${socket.id}`);

    // 1. Admin lấy thông báo chưa đọc
    socket.on("admin:getNotifications", async () => {
        try {
            console.log(`Fetching notifications for admin ${socket.userId}`);
            const notifications = await Notification.find({
                user: socket.userId,
            }).sort({ createdAt: -1 });

            socket.emit("admin:notifications", notifications);
        } catch (err) {
            console.log("Error fetching notifications:", err.message);
        }
    });

    // 2. Thông báo nhà cung cấp mới được kích hoạt, chờ admin phê duyệt
    socket.on("admin:newSupplierActivated", (notification) => {
        socket.emit("admin:newSupplierActivated", notification);
    });

    // 3. Đánh dấu một thông báo là đã đọc
    socket.on("admin:seenNotification", async (notificationId) => {
        try {
            await Notification.findOneAndUpdate(
                { _id: notificationId, user: socket.userId },
                { seen: true }
            );
        } catch (err) {
            console.log("Error updating notification:", err.message);
        }
    });

    // 4. Đánh dấu tất cả thông báo là đã đọc
    socket.on("admin:seenNotifications", async () => {
        try {
            await Notification.updateMany(
                { user: socket.userId, seen: false },
                { seen: true }
            );
        } catch (err) {
            console.log("Error updating notifications:", err.message);
        }
    });

    // 5. Ping-pong kiểm tra online
    socket.on("admin:ping", () => {
        socket.emit("admin:pong");
    });
};
