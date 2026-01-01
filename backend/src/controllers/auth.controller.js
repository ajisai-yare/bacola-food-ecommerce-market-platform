const jwt = require('jsonwebtoken');

// Utils
const ApiError = require('../utils/error.util');
const { filterPayload } = require('../utils/extract.util');
const { setCookie, getCookie, clearCookie } = require('../utils/cookie.util');
const sendMail = require('../utils/sendMail.util');
const catchAsync = require('../utils/catchAsync.util');

// Socket 
const { io } = require('../../app');
const { onlineAdmins } = require("../socket/sessions");

const Notification = require("../models/notification.model");
const User = require('../models/user.model');
const Supplier = require('../models/supplier.model');
const Cart = require('../models/cart.model');
const Image = require('../models/image.model');
const { token } = require('morgan');

exports.signupUser = catchAsync(async (req, res, next) => {
    const filtered = filterPayload(req.body, []);
    const user = await User.create(filtered);

    const token = user.createActiveToken();
    await user.save({ validateBeforeSave: false });

    const verifyUrl = `${process.env.FRONTEND_USER_URL}/verify/${token}`;
    const html = `
      <h2>Kích hoạt tài khoản</h2>
      <p>Xin chào <strong>${user.full_name}</strong>,</p>
      <p>Cảm ơn bạn đã đăng ký tài khoản tại hệ thống của chúng tôi.</p>
      <p>Vui lòng nhấn vào nút bên dưới để kích hoạt tài khoản:</p>
      <a href="${verifyUrl}" 
         style="display:inline-block;padding:10px 20px;background:#0ea5e9;color:white;border-radius:6px;text-decoration:none;">
         Kích hoạt tài khoản
      </a>
      <p>Hoặc truy cập link sau (nếu nút không hoạt động):</p>
      <p>${verifyUrl}</p>
    `;

    await sendMail({
        to: user.email,
        subject: 'Bacola - Xác thực tài khoản của bạn',
        html,
    });


    res.status(201).json({
        status: 'success',
        message: "Đăng ký thành công. Vui lòng kích hoạt tài khoản qua email",
    });
});

exports.loginUser = catchAsync(async (req, res, next) => {
    if (!req.body.username || !req.body.password) {
        return next(new ApiError(400, "Thông tin đăng nhập không đủ"));
    }

    let user = await User.findOne({ username: req.body.username }).select('+password');

    if (user && user.status === 'inactive') {
        return next(new ApiError(401, "Tài khoản của bạn chưa kích hoạt"));
    }

    if (user && user.status === 'banned') {
        return next(new ApiError(403, "Tài khoản của bạn đã bị khóa"));
    }

    if (!user || !(await user.comparePassword(req.body.password, user.password))) {
        return next(new ApiError(401, "Mật khẩu không chính xác"));
    }

    if (user.role === 'admin') {
        return next(new ApiError(403, "Bạn không có quyền đăng nhập ở đây"));
    }

    // Get images
    const images = await Image.find({ user_id: user._id });
    if (images.length > 0) {
        user.avatar = images[0].image_url;
    }

    // Ensure user has a cart
    let cart = await Cart.findOne({ user_id: user._id });
    if (!cart) {
        cart = await Cart.create({ user_id: user._id });
    }
    user.cart_id = cart._id;

    sendToken(user, 200, res);
});

exports.signupSupplier = catchAsync(async (req, res, next) => {
    const { username, password, email, full_name, phone, store_name, business_license, address } = req.body;
    if (!username || !password || !email || !full_name || !phone || !store_name || !business_license || !address) {
        return next(new ApiError(400, "Vui lòng cung cấp đầy đủ thông tin"));
    }
    const user = await User.create({
        username,
        password,
        email,
        full_name,
        phone,
        role: 'supplier',
    });

    if (!user) {
        return next(new ApiError(500, "Đăng ký thất bại"));
    }

    const supplier = await Supplier.create({
        _id: user._id,
        store_name,
        business_license,
        address,
        contact_phone: [phone],
    });

    if (!supplier) {
        await User.findByIdAndDelete(user._id);
        return next(new ApiError(500, "Đăng ký nhà cung cấp thất bại"));
    }

    const token = user.createActiveToken();
    await user.save({ validateBeforeSave: false });

    const verifyUrl = `${process.env.FRONTEND_SUPPLIER_URL}/verify/${token}`;
    const html = `
      <h2>Kích hoạt tài khoản người bán</h2>
      <p>Xin chào <strong>${user.full_name}</strong>,</p>
      <p>Cảm ơn bạn đã đăng ký tài khoản người bán tại hệ thống của chúng tôi.</p>
      <p>Sau khi kích hoạt tài khoản, bạn sẽ được xem xét và phê duyệt trước khi có thể bán hàng trên nền tảng.</p>
      <p>Thời gian xét duyệt có thể mất từ 3 đến 5 ngày làm việc.</p>
      <br/>
      <p>Để kích hoạt tài khoản, vui lòng nhấn vào nút bên dưới để kích hoạt tài khoản:</p>
      <a href="${verifyUrl}" 
         style="display:inline-block;padding:10px 20px;background:#0ea5e9;color:white;border-radius:6px;text-decoration:none;">
         Kích hoạt tài khoản
      </a>
      <p>Hoặc truy cập link sau (nếu nút không hoạt động):</p>
      <p>${verifyUrl}</p>

      <br/>
        <p>Trân trọng,</p>
        <p>Đội ngũ Bacola</p>
    `;

    await sendMail({
        to: user.email,
        subject: 'Bacola - Xác thực tài khoản người bán',
        html,
    });


    res.status(201).json({
        status: 'success',
        message: "Đăng ký thành công. Vui lòng kích hoạt tài khoản qua email",
    });
});

exports.loginSupplier = catchAsync(async (req, res, next) => {
    if (!req.body.username || !req.body.password) {
        return next(new ApiError(400, "Thông tin đăng nhập không đủ"));
    }

    let user = await User.findOne({ username: req.body.username }).select('+password');

    if (user && user.status === 'inactive') {
        return next(new ApiError(401, "Tài khoản của bạn chưa kích hoạt"));
    }
    if (user && user.status === 'banned') {
        return next(new ApiError(403, "Tài khoản của bạn đã bị khóa"));
    }
    if (!user || !(await user.comparePassword(req.body.password, user.password))) {
        return next(new ApiError(401, "Mật khẩu không chính xác"));
    }

    const supplier = await Supplier.findOne({ _id: user._id, status: 'active' });
    if (!supplier) {
        return next(new ApiError(403, "Tài khoản người bán chưa được phê duyệt hoặc bị khóa"));
    }
    // Get images
    const images = await Image.find({ user_id: user._id });
    if (images.length > 0) {
        user.avatar = images[0];
    }

    user.password = undefined;
    sendToken(user, 200, res);
});


exports.adminLogin = catchAsync(async (req, res, next) => {
    if (!req.body.username || !req.body.password) {
        return next(new ApiError(400, "Thông tin đăng nhập không đủ"));
    }
    // Select admin no password field
    const user = await User.findOne({ username: req.body.username, role: 'admin' }).select('+password');
    if (!user || !(await user.comparePassword(req.body.password, user.password))) {
        return next(new ApiError(401, "Mật khẩu không chính xác hoặc bạn không phải là quản trị viên"));
    }

    // Loại bỏ password trước khi gửi về
    user.password = undefined;
    sendToken(user, 200, res);


});

exports.activateAccount = async (req, res, next) => {
    const user = await User.findOne({ active_token: req.params.token }).select('-password');
    if (!user) {
        return next(new ApiError(400, 'Liên kết không hợp lệ'));
    } else if (user.active_token_expires < Date.now()) {
        await Supplier.findByIdAndDelete(user._id);
        await User.findByIdAndDelete(user._id);

        return next(new ApiError(400, 'Liên kết đã hết hạn. Vui lòng đăng ký lại.'));
    }

    // Cập nhật trạng thái user
    user.status = 'active';
    user.active_token = undefined;
    user.active_token_expires = undefined;
    await user.save({ validateBeforeSave: false });

    // Lấy thông tin supplier
    const supplier = await Supplier.findById(user._id).select('-_id -__v');
    user.supplier = supplier;

    // -------------------------
    // THÔNG BÁO ADMIN
    // -------------------------
    const admin = await User.findOne({ role: 'admin' }).select('_id');

    const adminNotificationPayload = {
        title: "Phê duyệt nhà bán hàng mới",
        message: `Nhà bán hàng ${supplier.store_name} đã kích hoạt tài khoản. Hãy kiểm tra thông tin đính kèm và phê duyệt.`,
        type: "system",
        fe_url: '/supplier?status=pending',
        metadata: { supplierId: supplier._id },
        user: admin._id
    };

    // Lưu vào DB (luôn luôn)
    const notification = await Notification.create(adminNotificationPayload);

    // Admin đang online thì gửi realtime
    onlineAdmins.forEach(socketId => {
        io.to(socketId).emit("admin:newSupplierActivated", {
            supplierId: supplier._id,
            notification: notification,
        });
    });

    // -------------------------

    res.status(200).json({
        status: 'success',
        message: 'Kích hoạt tài khoản thành công!',
    });
};

exports.protect = catchAsync(async (req, res, next) => {
    const token = req.cookies.access_token;

    if (!token) {
        return next(new ApiError(401, "Bạn chưa đăng nhập"));
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    } catch (err) {
        return next(new ApiError(401, "Token không hợp lệ hoặc đã hết hạn"));
    }

    // Không lấy password và các trường không cần thiết
    const user = await User.findById(decoded._id).select('-password');

    if (!user) {
        return next(new ApiError(404, "Người dùng không tồn tại"));
    }

    req.user = user;
    next();
});


exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        if (roles.includes(req.user.role)) {
            next();
        } else {
            return next(new ApiError(403, "Bạn không có quyền truy cập tài nguyên này"));
        }
    };
};

exports.logout = catchAsync(async (req, res, next) => {
    await clearCookie(res);
    res.status(200).json({
        status: 'success',
        message: "Đăng xuất thành công",
    });
});

const sendToken = (user, statusCode, res) => {
    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET_KEY, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });

    res.cookie("access_token", token, {
        httpOnly: true,
        secure: false,           // true nếu HTTPS
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.status(statusCode).json({
        status: "success",
        message: "Đăng nhập thành công",
        data: {
            token,
            user: {
                _id: user._id,
                username: user.username,
                full_name: user.full_name,
                role: user.role,
                avatar: user.avatar || null,
            },
            cart: {
                _id: user.cart_id,
            }
        }
    });
};

