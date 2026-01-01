const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const fs = require('fs');
const XLSX = require('xlsx');

const User = require('../models/user.model');
const Image = require('../models/image.model');
const mongoose = require('mongoose');
const { request } = require('http');

// // FOR USER ITSELF
exports.getMe = catchAsync(async (req, res, next) => {
    let user = await User.findById(req.user._id).select('-password -__v -role -status').lean();
    if (!user) {
        return next(new ApiError(404, 'Người dùng không tồn tại'));
    }

    const avatar = await Image.findOne({ user_id: req.user._id });
    user.avatar = avatar ? avatar.image_url : null;
    console.log('user: ', user);
    res.status(200).json({
        status: 'success',
        message: "Lấy thông tin cá nhân thành công",
        data: {
            user
        }
    });
});

exports.updateMe = catchAsync(async (req, res, next) => {
    const { full_name, gender, dob } = req.body;
    if (!full_name && !gender && !dob) {
        return next(new ApiError(400, 'Vui lòng cung cấp thông tin cần cập nhật'));
    }
    let user = await User.findByIdAndUpdate(req.user._id,
        { full_name, gender, dob }
        , { new: true, runValidators: true }).select('-password -__v -role -status')
        .lean();

    const avatar = await Image.findOne({ user_id: req.user._id });
    user.avatar = avatar;
    res.status(200).json({
        status: 'success',
        message: "Cập nhật thông tin cá nhân thành công",
        data: {
            user
        }
    });
});

exports.deleteMe = catchAsync(async (req, res, next) => {
    const user = await User.findByIdAndUpdate(req.user.id, { status: 'inactive' });
    if (!user) {
        return next(new ApiError(404, 'Người dùng không tồn tại'));
    }
    res.status(200).json({
        status: 'success',
        message: "Xóa thông tin cá nhân thành công",
        data: null
    });
});

// // FOR ADMINTRATOR
exports.getAllUsers = catchAsync(async (req, res, next) => {
    const reservedKeys = [
        'page',
        'limit',
        'order_by',
        'order_direction',
        'search'
    ];

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const search = req.query.search?.trim() || '';
    const orderBy = req.query.order_by || 'created_at';
    const orderDirection = req.query.order_direction === 'asc' ? 1 : -1;

    // ================================
    // BASE FILTER
    // ================================
    let filter = {};
    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) {
            filter[key] = req.query[key];
        }
    });

    // ================================
    // SEARCH
    // ================================
    if (search) {
        filter.$or = [
            { username: { $regex: search, $options: 'i' } },
            { full_name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { phone: { $regex: search, $options: 'i' } },
            { role: { $regex: search, $options: 'i' } },
            { status: { $regex: search, $options: 'i' } },
        ];
    }

    // ================================
    // QUERY
    // ================================
    const users = await User.find(filter)
        .select('-password -__v')
        .sort({ [orderBy]: orderDirection })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

    const total = users.length === 0 ? 0 : await User.countDocuments(filter);

    return res.status(200).json({
        status: 'success',
        message: 'Lấy danh sách người dùng thành công',
        data: {
            users,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
            },
        },
    });
});



exports.createUser = catchAsync(async (req, res, next) => {
    const { username, password, full_name, email, phone, role } = req.body;
    const status = 'inactive';
    if (!username || !password || !full_name || !email || !phone) {
        return next(new ApiError(400, 'Vui lòng cung cấp đầy đủ thông tin'));
    }
    const user = await User.create({ username, password, full_name, email, phone, role, status });
    if (!user) {
        return next(new ApiError(500, 'Tạo người dùng thất bại'));
    }

    res.status(201).json({
        status: 'success',
        message: "Tạo người dùng thành công",
        data: {
            user
        }
    });
});

exports.updateUser = catchAsync(async (req, res, next) => {
    const { full_name, username, email, phone, role, status } = req.body;
    const updatedUser = await User.findByIdAndUpdate(req.params.userId,
        {
            full_name,
            username,
            email,
            phone,
            role,
            status
        },
        { new: true, runValidators: true }).select('-password');
    if (!updatedUser) {
        return next(new ApiError(404, 'Người dùng không tồn tại'));
    }
    res.status(200).json({
        status: 'success',
        message: "Cập nhật người dùng thành công",
        data: {
            user: updatedUser
        }
    });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
    const deletedUser = await User.findByIdAndDelete(req.params.id).select('-password');
    if (!deletedUser) {
        return next(new ApiError(404, 'Người dùng không tồn tại'));
    }
    res.status(200).json({
        status: 'success',
        message: "Xóa người dùng thành công",
        data: {
            user: deletedUser
        }
    });
});

exports.importItem = async (req, res) => {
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
        await User.insertMany(items);
        fs.unlinkSync(file.path); // xoá file tạm
        res.status(201).json({
            status: "success",
            message: `Đã nhập ${items.length} người dùng thành công!`,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "error", message: "Không thể nhập dữ liệu!", error: error.message });
    }
};

exports.getUserStatistics = catchAsync(async (req, res) => {
    const { type = 'month', year, month } = req.query;

    /* ================================
     * DATE RANGE
     * ================================ */
    let startDate, endDate;

    const endOfDay = (date) =>
        new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

    if (type === 'month') {
        startDate = new Date(year, month - 1, 1);
        endDate = endOfDay(new Date(year, month, 0));
    }

    if (type === 'year') {
        startDate = new Date(`${year}-01-01`);
        endDate = endOfDay(new Date(`${year}-12-31`));
    }

    const matchStage = {
        created_at: { $gte: startDate, $lte: endDate },
    };

    /* ================================
     * GROUP KEY
     * ================================ */
    const groupId =
        type === 'month'
            ? { day: { $dayOfMonth: '$created_at' } }
            : { month: { $month: '$created_at' } };

    const label =
        type === 'month'
            ? {
                $toString: '$_id.day',
            }
            : {
                $concat: [
                    {
                        $cond: [
                            { $lt: ['$_id.month', 10] },
                            { $concat: ['0', { $toString: '$_id.month' }] },
                            { $toString: '$_id.month' },
                        ],
                    },
                    '/',
                    year,
                ],
            };

    /* ================================
     * CHART DATA
     * ================================ */
    const chart = await User.aggregate([
        { $match: matchStage },

        {
            $group: {
                _id: groupId,
                totalUsers: { $sum: 1 },
                activeUsers: {
                    $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] },
                },
                bannedUsers: {
                    $sum: { $cond: [{ $eq: ['$status', 'banned'] }, 1, 0] },
                },
            },
        },

        {
            $project: {
                _id: 0,
                label,
                totalUsers: 1,
                activeUsers: 1,
                bannedUsers: 1,
            },
        },

        { $sort: { label: 1 } },
    ]);

    /* ================================
     * SUMMARY
     * ================================ */
    const summaryAgg = await User.aggregate([
        { $match: matchStage },

        {
            $group: {
                _id: null,
                totalUsers: { $sum: 1 },
                activeUsers: {
                    $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] },
                },
                inactiveUsers: {
                    $sum: { $cond: [{ $eq: ['$status', 'inactive'] }, 1, 0] },
                },
                bannedUsers: {
                    $sum: { $cond: [{ $eq: ['$status', 'banned'] }, 1, 0] },
                },
            },
        },
    ]);

    const summary = summaryAgg[0] || {
        totalUsers: 0,
        activeUsers: 0,
        inactiveUsers: 0,
        bannedUsers: 0,
    };

    return res.status(200).json({
        status: 'success',
        data: {
            summary,
            chart,
        },
    });
});
