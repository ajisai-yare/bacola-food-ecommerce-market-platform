const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const jwt = require("jsonwebtoken");
const http = require('http');
const { Server } = require("socket.io");
const socketHandler = require('./src/socket');

const ApiError = require('./src/utils/error.util');

// const globalErrorHandler = require('./src/controllers/error.controller');

// const productRouter = require('./src/routes/product.route');
const authRouter = require('./src/routes/auth.router');
const userRouter = require('./src/routes/user.route');
const supplierRouter = require('./src/routes/supplier.route');
const shippinginfoRouter = require('./src/routes/shippinginfo.route');
const categoryRouter = require('./src/routes/category.route');
const productRouter = require('./src/routes/product.route');
const cartRouter = require('./src/routes/cart.route');
const cartItemRouter = require('./src/routes/cartitem.route');
const priceRouter = require('./src/routes/price.route');
const imageRouter = require('./src/routes/image.route');
const paymentRouter = require('./src/routes/payment.route');
const orderRouter = require('./src/routes/order.route');
const orderdetailRouter = require('./src/routes/orderdetail.route');
const voucherRouter = require('./src/routes/voucher.route');
const reviewRouter = require('./src/routes/review.route');
const refundRouter = require('./src/routes/refund.router');
const reportRouter = require('./src/routes/report.route');
const inventoryRouter = require('./src/routes/inventory.route');
const chatRouter = require('./src/routes/conservation.route');
const settingRouter = require('./src/routes/setting.route');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_ACTIVE_URL.split(','),
        methods: ["GET", "POST", "PATCH", "DELETE"],
        credentials: true
    }
});

app.set('io', io);

socketHandler(io);

// Middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev')); // Use for dev
}
// app.set('trust proxy', 1);
app.use(
    cors({
        credentials: true,
        origin: process.env.FRONTEND_ACTIVE_URL.split(','),
    }),
);

console.log(`Allow CORS: ${process.env.FRONTEND_ACTIVE_URL.split(',')}`);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(`${__dirname}/public`));

// // Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/user', userRouter);
app.use('/api/v1/supplier', supplierRouter);
app.use('/api/v1/shipping-info', shippinginfoRouter);
app.use('/api/v1/category', categoryRouter);
app.use('/api/v1/product', productRouter);
app.use('/api/v1/cart', cartRouter);
app.use('/api/v1/cartitem', cartItemRouter);
app.use('/api/v1/price', priceRouter);
app.use('/api/v1/image', imageRouter);
app.use('/api/v1/payment', paymentRouter);
app.use('/api/v1/order', orderRouter);
app.use('/api/v1/order-detail', orderdetailRouter);
app.use('/api/v1/voucher', voucherRouter);
app.use('/api/v1/review', reviewRouter);
app.use('/api/v1/refund', refundRouter);
app.use('/api/v1/report', reportRouter);
app.use('/api/v1/inventory', inventoryRouter);
app.use('/api/v1/chat', chatRouter);
app.use('/api/v1/setting', settingRouter);


// Undefined routes
app.use((req, res, next) => {
    return next(
        new ApiError(
            404,
            "Đường dẫn " + req.originalUrl + " không tồn tại trong hệ thống",
        ),
    );
});

// // Handle Errors
// app.use(globalErrorHandler);

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});


module.exports = { app, server, io };
