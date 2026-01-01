const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const { filterPayload } = require('../utils/extract.util');

const Voucher = require('../models/voucher.model');

exports.getAllVouchers = catchAsync(async (req, res) => {
    const reservedKeys = [
        "page",
        "limit",
        "order_by",
        "order_direction",
        "search",
    ];
    // Phân trang
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 1000;
    const orderBy = req.query.order_by || 'created_at';
    const orderDirection = req.query.order_direction === 'asc' ? 1 : -1;

    // Build filter động
    const filter = {};
    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) {
            // Gán vào filter
            filter[key] = req.query[key];
        }
    });

    // Search theo mã voucher (dùng regex để chứa ký tự bất kỳ)
    if (req.query.search) {
        filter.code = { $regex: req.query.search, $options: 'i' };
    }

    // Nếu không phải admin → chỉ lấy voucher active
    if (req.user.role !== 'admin') {
        filter.status = 'active';
    }

    // Tổng số voucher
    const total = await Voucher.countDocuments(filter);

    // Lấy voucher theo phân trang
    const vouchers = await Voucher.find(filter)
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ [orderBy]: orderDirection })
        .lean();

    res.status(200).json({
        status: 'success',
        data: {
            vouchers,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        }
    });
});

exports.getVoucherById = catchAsync(async (req, res, next) => {
    const filter = req.user.role === 'admin' ? {} : { status: 'active' };
    const voucher = await Voucher.findById(req.params.voucherId).where(filter);
    if (!voucher) {
        return next(new ApiError(404, 'Không tìm thấy voucher'));
    }
    res.status(200).json({
        status: 'success',
        message: "Lấy thông tin voucher thành công",
        data: {
            voucher: voucher
        }
    });
});


// --------ADMIN ONLY--------
exports.createVoucher = catchAsync(async (req, res) => {
    const {
        code, discount_type, discount_qty,
        discount_value, discount_max_value,
        min_order_value, start_date, end_date
    } = req.body;

    if (!code || !discount_type || discount_value == null || !min_order_value || !start_date) {
        throw new ApiError(400, 'Thiếu thông tin bắt buộc');
    }

    if (code.trim() === '' || discount_type.trim() === '' || isNaN(discount_value) || isNaN(min_order_value) || isNaN(new Date(start_date).getTime())) {
        throw new ApiError(400, 'Thông tin không hợp lệ');
    }

    const newVoucher = await Voucher.create(
        {
            code: code.trim(),
            discount_type: discount_type.trim(),
            discount_qty: discount_qty != null ? discount_qty : 0,
            discount_value,
            discount_max_value: discount_max_value != null ? discount_max_value : 0,
            min_order_value,
            start_date: new Date(start_date),
            end_date: end_date ? new Date(end_date) : null,
        }
    );

    if (!newVoucher) {
        throw new ApiError(500, 'Tạo voucher thất bại');
    }
    res.status(201).json({
        status: 'success',
        message: "Tạo voucher thành công",
        data: {
            voucher: newVoucher
        }
    });
});

exports.updateVoucher = catchAsync(async (req, res, next) => {
    const { code, discount_type, discount_qty,
        discount_value, discount_max_value,
        min_order_value, start_date, end_date, status } = req.body;

    if (code != null && code.trim() === '' ||
        discount_type != null && discount_type.trim() === '' ||
        (discount_value != null && isNaN(discount_value)) ||
        (min_order_value != null && isNaN(min_order_value)) ||
        (start_date != null && isNaN(new Date(start_date).getTime())) ||
        (status != null && !['active', 'expired', 'disabled'].includes(status))
    ) {
        return next(new ApiError(400, 'Thông tin không hợp lệ'));
    }

    const voucher = await Voucher.findById(req.params.voucherId);
    if (!voucher) {
        return next(new ApiError(404, 'Không tìm thấy voucher'));
    }
    // Cập nhật các trường nếu có trong payload
    if (code != null) voucher.code = code.trim();
    if (discount_type != null) voucher.discount_type = discount_type.trim();
    if (discount_qty != null) voucher.discount_qty = discount_qty;
    if (discount_value != null) voucher.discount_value = discount_value;
    if (discount_max_value != null) voucher.discount_max_value = discount_max_value;
    if (min_order_value != null) voucher.min_order_value = min_order_value;
    if (start_date != null) voucher.start_date = new Date(start_date);
    if (end_date != null) voucher.end_date = new Date(end_date);
    if (status != null) voucher.status = status;
    voucher.updated_at = Date.now();
    await voucher.save();
    res.status(200).json({
        status: 'success',
        message: "Cập nhật voucher thành công",
        data: {
            voucher: voucher
        }
    });
});

exports.deleteVoucher = catchAsync(async (req, res, next) => {
    const voucher = await Voucher.findByIdAndDelete(req.params.voucherId);

    res.status(200).json({
        status: 'success',
        message: "Xóa voucher thành công",
        data: null
    });
});

