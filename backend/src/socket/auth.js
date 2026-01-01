const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

exports.authenticateSocket = async (socket) => {
    try {
        // Lấy token từ handshake.auth (ĐÚNG)
        const token = socket.handshake.auth?.token;

        if (!token) {
            console.log("⚠️ No socket token found in handshake.auth");
            return null;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

        const user = await User.findById(decoded._id);
        if (!user) {
            console.log("⚠️ Socket user not found:", decoded._id);
            return null;
        }
        return {
            _id: user._id,
            role: user.role
        };
    } catch (err) {
        console.log("⚠️ Socket authentication error:", err.message);
        return null;
    }
};
