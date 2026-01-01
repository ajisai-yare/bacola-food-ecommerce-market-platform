const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const { filterPayload } = require('../utils/extract.util');
const sendMail = require('../utils/sendMail.util');
const fs = require('fs');
const XLSX = require('xlsx');

// Socket.io
const { onlineSuppliers } = require('../socket/sessions.js');

const Supplier = require('../models/supplier.model');
const User = require('../models/user.model');
const Image = require('../models/image.model');
const Notification = require('../models/notification.model');

// // For all users
exports.getAllSuppliers = catchAsync(async (req, res, next) => {
    const reservedKeys = [
        "page",
        "limit",
        "order_by",
        "order_direction",
        "search",
    ];
    // ======== Pagination ========
    const page = req.query.page ? parseInt(req.query.page, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;

    // ======== Sorting ========
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "asc" ? 1 : -1;

    // ======== Search ========
    const search = req.query.search?.trim() || "";

    // ======== Filter (object hoặc JSON string) ========
    let filter = {};

    // Duyệt tất cả query
    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) {
            // Gán vào filter
            filter[key] = req.query[key];
        }
    });

    // ======== Search conditions ========
    if (search) {
        filter.$or = [
            { store_name: { $regex: search, $options: "i" } },
            { display_name: { $regex: search, $options: "i" } },
            { business_license: { $regex: search, $options: "i" } },
            { status: { $regex: search, $options: "i" } },
        ];
    }

    // ======== Query DB ========
    const [suppliers, total] = await Promise.all([
        Supplier.find(filter)
            .sort({ [orderBy]: orderDirection })
            .skip((page - 1) * limit)
            .limit(limit),

        Supplier.countDocuments(filter),
    ]);

    // ======== Response ========
    return res.status(200).json({
        status: "success",
        message: "Lấy danh sách nhà cung cấp thành công",
        data: {
            suppliers,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
            },
        },
    });
});

exports.getSupplier = catchAsync(async (req, res, next) => {
    let supplier = await Supplier.findById(req.params.supplierId).populate("_id", "-password").lean();
    if (!supplier) {
        return res.status(200).json({
            status: 'success',
            message: 'Không tìm thấy nhà cung cấp',
        });
    }

    const logo = await Image.findOne({ user_id: supplier._id });
    supplier.logo = logo;
    res.status(200).json({
        status: 'success',
        message: "Lấy thông tin nhà cung cấp thành công",
        data: {
            supplier: supplier,
        }
    });
});

// // For admin
exports.createSupplier = catchAsync(async (req, res, next) => {
    const newSupplier = await Supplier.create(filter);
    await User.findByIdAndUpdate(newSupplier._id, { role: 'supplier' });

    if (!newSupplier) {
        return next(new ApiError(400, 'Tạo nhà cung cấp thất bại'));
    }

    res.status(201).json({
        status: 'success',
        message: "Tạo nhà cung cấp thành công",
        data: {
            supplier: newSupplier
        }
    });
});

exports.updateSupplier = catchAsync(async (req, res, next) => {
    const updates = filterPayload(req.body, []);
    const updatedSupplier = await Supplier.findByIdAndUpdate(req.params.supplierId, updates, { new: true, runValidators: true });
    if (!updatedSupplier) {
        return next(new ApiError(404, 'Nhà cung cấp không tồn tại'));
    }
    res.status(200).json({
        status: 'success',
        message: "Cập nhật nhà cung cấp thành công",
        data: {
            supplier: updatedSupplier
        }
    });
});

exports.deleteSupplier = catchAsync(async (req, res, next) => {
    const deletedSupplier = await Supplier.findByIdAndDelete(req.params.supplierId);
    if (!deletedSupplier) {
        return next(new ApiError(404, 'Nhà cung cấp không tồn tại'));
    }
    res.status(200).json({
        status: 'success',
        message: "Xóa nhà cung cấp thành công",
        data: null
    });
});

exports.approveSupplier = catchAsync(async (req, res, next) => {
    const io = req.app.get("io");
    const supplier = await Supplier.findOneAndUpdate(
        {
            _id: req.params.supplierId,
            status: 'pending',
        },
        {
            status: 'active',
            approved_at: new Date()
        },
        { new: true, runValidators: true }
    );
    if (!supplier) {
        return next(new ApiError(404, 'Nhà cung cấp không tồn tại'));
    }

    // Gửi thông báo cho nhà cung cấp
    const supplierNotificationPayload = {
        title: "Cửa hàng của bạn đã được phê duyệt",
        message: `Chúc mừng! Cửa hàng ${supplier.store_name} đã được phê duyệt và kích hoạt.`,
        type: "supplier",
        user: supplier._id,
    };
    const notification = await Notification.create(supplierNotificationPayload);

    // Gửi qua socket nếu nhà cung cấp đang online
    onlineSuppliers.forEach(socketId => {
        io.to(socketId).emit("supplier:newSupplierApproved", {
            supplierId: supplier._id,
            notification: notification,
        });
    });

    // Gửi email thông báo
    const supplierEmail = await User.findById(supplier._id).select("email");
    if (!supplierEmail) {
        return next(new ApiError(404, 'Email không tồn tại'));
    }

    const html =
        `<p>Chào ${supplier.display_name},</p>
        <p>Chúng tôi rất vui thông báo rằng cửa hàng <strong>${supplier.store_name}</strong> của bạn đã được phê duyệt và kích hoạt trên nền tảng của chúng tôi.</p>
        <p>Bây giờ bạn có thể bắt đầu thêm sản phẩm và quản lý cửa hàng của mình.</p>
        <p>Truy cập trang quản lý cửa hàng của bạn tại đây: <a href=${process.env.FRONTEND_SUPPLIER_URL}>Quản lý cửa hàng</a></p>
        <p>Chúc bạn kinh doanh thành công!</p>
        <p>Trân trọng,<br/>Đội ngũ Bacola</p>`;

    await sendMail({ to: supplierEmail.email, subject: "Bacola - Phê duyệt đăng ký kinh doanh cửa hàng", html });


    res.status(200).json({
        status: 'success',
        message: "Kích hoạt nhà cung cấp thành công",
        data: {
            supplier
        }
    });
});

// // For suppliers
exports.getMe = catchAsync(async (req, res, next) => {
    const supplier = await Supplier.findOne({ user: req.user.id }).populate("_id", "-password");
    if (!supplier) {
        return next(new ApiError(404, 'Người dùng chưa phải là nhà cung cấp'));
    };
    res.status(200).json({
        status: 'success',
        message: "Lấy thông tin nhà cung cấp thành công",
        data: {
            supplier: supplier
        }
    });
});

exports.updateMe = catchAsync(async (req, res, next) => {
    const supplier = await Supplier.findOne({ user: req.user.id });
    if (!supplier) {
        return next(new ApiError(404, 'Người dùng chưa phải là nhà cung cấp'));
    }
    const updates = filterPayload(req.body, []);
    const updatedSupplier = await Supplier.findByIdAndUpdate(supplier._id, updates, { new: true, runValidators: true });
    res.status(200).json({
        status: 'success',
        message: "Cập nhật thông tin nhà cung cấp thành công",
        data: {
            supplier: updatedSupplier
        }
    });
});

exports.deleteMe = catchAsync(async (req, res, next) => {
    const supplier = await Supplier.findOne({ user: req.user.id });
    if (!supplier) {
        return next(new ApiError(404, 'Người dùng chưa phải là nhà cung cấp'));
    }
    await Supplier.findByIdAndDelete(supplier._id);
    res.status(204).json({
        status: 'success',
        message: "Xóa thông tin nhà cung cấp thành công",
        data: null
    });
});

exports.importItems = async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ status: "error", message: "Không có file nào được tải lên!" });
        }

        let items = [];

        // Nếu là Excel (.xlsx)
        if (file.mimetype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
            const workbook = XLSX.readFile(file.path);
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            items = XLSX.utils.sheet_to_json(sheet);
        } else if (file.mimetype === "application/json" || file.originalname.endsWith(".json")) {
            // Nếu là JSON
            const raw = fs.readFileSync(file.path, "utf-8");
            items = JSON.parse(raw);
        } else {
            return res.status(400).json({ status: "error", message: "Định dạng file không hợp lệ!" });
        }

        // Kiểm tra dữ liệu
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ status: "error", message: "File không có dữ liệu hợp lệ!" });
        }

        // Ghi vào MongoDB
        await Supplier.insertMany(items);
        fs.unlinkSync(file.path); // xoá file tạm
        res.status(201).json({
            status: "success",
            message: `Đã nhập ${items.length} nhà cung cấp thành công!`,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "error", message: "Không thể import dữ liệu!", error: error.message });
    }
};
