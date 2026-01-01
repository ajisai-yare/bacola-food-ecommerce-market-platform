const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');

const Inventory = require('../models/inventory.model');
const Product = require('../models/product.model');

exports.getProductInventory = catchAsync(async (req, res, next) => {
    const reservedKeys = ['limit', 'page', 'order_by', 'order_direction'];
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 1000;
    const search = req.query.search?.trim() || "";
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "desc" ? -1 : 1;

    // Base filter
    let filter = {};
    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) filter[key] = req.query[key];
    });

    const inventory = await Inventory.findOne({ product_id: req.params.productId, ...filter });

    if (!inventory) {
        return next(new ApiError(404, 'Không tìm thấy kho hàng cho sản phẩm này.'));
    }

    const total = await Inventory.countDocuments({ product_id: req.params.productId });
    res.status(200).json({
        status: 'success',
        message: 'Lấy thông tin kho hàng thanh công.',
        data: {
            inventory,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
            },
        }
    });
});

exports.createInventory = catchAsync(async (req, res, next) => {
    const { product_id, stock, reserved, threshold } = req.body;
    const existingInventory = await Inventory.findOne({ product_id: product_id });
    if (existingInventory) {
        return next(new ApiError(400, 'Inventory for this product already exists.'));
    }
    const inventory = new Inventory({
        product_id: product_id,
        stock: stock || 0,
        reserved: reserved || 0,
        threshold: threshold || 5,
        logs: [
            {
                type: 'import',
                qty: req.body.stock || 0,
                note: 'Initial stock import',
            },
        ]
    });
    await inventory.save();
    res.status(201).json(inventory);
});

exports.updateInventory = catchAsync(async (req, res, next) => {
    const { type, qty, note, threshold, productStatus } = req.body;
    console.log(req.body);
    const inventory = await Inventory.findOne({ product_id: req.params.productId });
    if (!inventory) {
        return next(new ApiError(404, 'Không tìm thấy kho hàng.'));
    }

    if (productStatus === 'approved' && inventory.stock === 0 && type === 'import') {
        const product = await Product.findByIdAndUpdate(
            req.params.productId,
            { status: 'available' },
            { new: true }
        );
    }
    const amount = Number(qty);
    if (!Number.isFinite(amount)) {
        return next(new ApiError(400, 'Số lượng không hợp lệ'));
    }
    switch (type) {
        case 'import':
            inventory.stock += amount;
            inventory.logs.push({ type: 'import', qty: amount, note });
            break;
        case 'export':
            if (inventory.stock - amount < 0) {
                return next(new ApiError(400, 'Không đủ hàng trong kho để xuất.'));
            }
            inventory.stock -= amount;
            inventory.logs.push({ type: 'export', qty: amount, note });
            break;
        case 'correction':
            inventory.stock = Math.max(0, inventory.stock + amount);
            inventory.logs.push({ type: 'correction', qty: amount, note });
            break;
        default:
            return next(new ApiError(400, 'Loại cập nhật không hợp lệ.'));
    }

    if (threshold !== undefined) {
        inventory.threshold = threshold;
    }
    await inventory.save();
    res.status(200).json({
        status: 'success',
        message: 'Cập nhật kho hàng thành công.',
        data: {
            inventory
        }
    })
});