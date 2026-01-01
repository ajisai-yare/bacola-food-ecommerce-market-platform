exports.joinRooms = (socket, user) => {
    const { id, role } = user;

    // Room cá nhân
    socket.join(`user_${id}`);

    if (role === "admin") {
        socket.join("adminRoom");
        console.log(`Admin ${id} joined adminRoom`);
    }

    if (role === "supplier") {
        socket.join(`supplier_${id}`);
        console.log(`Supplier ${id} joined supplier_${id}`);
    }

    if (role === "user") {
        socket.join(`user_${id}`);
        console.log(`User ${id} joined user_${id}`);
    }
};
