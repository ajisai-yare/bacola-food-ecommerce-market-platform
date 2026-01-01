const { authenticateSocket } = require("./auth");
const { joinRooms } = require("./rooms");
const { onlineAdmins, onlineSuppliers, onlineUsers } = require("./sessions");

module.exports = (io) => {
    io.on("connection", async (socket) => {

        // 1. Xác thực
        const user = await authenticateSocket(socket);

        if (!user) {
            console.log("❌ Invalid socket connection — disconnected");
            return socket.disconnect(true);
        }

        const { _id, role } = user;
        socket.userId = _id;
        socket.role = role;

        // 2. GẮN LISTENER TRƯỚC KHI FE GỬI EVENT
        if (role === "admin") require("./events/admin.event.js")(io, socket);
        if (role === "supplier") require("./events/supplier.event.js")(io, socket);
        if (role === "user") require("./events/user.event.js")(io, socket);

        // 3. Join room
        joinRooms(socket, user);

        // 4. Lưu session online
        if (role === "admin") onlineAdmins.set(_id.toString(), socket.id);
        if (role === "supplier") onlineSuppliers.set(_id.toString(), socket.id);
        if (role === "user") onlineUsers.set(_id.toString(), socket.id);

        // 5. Log
        console.log(`User ${_id} (${role}) connected — socket: ${socket.id}`);

        // 6. Cleanup khi disconnect
        socket.on("disconnect", () => {
            console.log(`User ${socket.userId} (${socket.role}) disconnected`);

            if (socket.role === "admin") onlineAdmins.delete(socket.userId);
            if (socket.role === "supplier") onlineSuppliers.delete(socket.userId);
            if (socket.role === "user") onlineUsers.delete(socket.userId);
        });
    });
};
