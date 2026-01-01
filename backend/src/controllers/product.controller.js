const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const mongoose = require('mongoose');

const Product = require('../models/product.model');
const OrderDetail = require('../models/orderdetail.model');
const Review = require('../models/review.model');
const Report = require('../models/report.model');
const Price = require('../models/price.model');
const Image = require('../models/image.model');
const Category = require('../models/category.model');
const Inventory = require('../models/inventory.model');


// ----- FOR ADMIN ------
// Admin get all products with pagination, sorting, filtering
// GET /api/v1/products/admin?limit=10&page=1&order_by=createdAt&order_direction=desc
exports.getAllProducts = catchAsync(async (req, res, next) => {
    const reservedKeys = [
        "page",
        "limit",
        "order_by",
        "order_direction",
        "search",
        "onSale",
        "bestSeller"
    ];

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const search = req.query.search?.trim() || "";
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "asc" ? 1 : -1;

    // Base filter
    let filter = {};
    Object.keys(req.query).forEach(key => {
        if (!reservedKeys.includes(key)) filter[key] = req.query[key];
    });

    if (search) {
        filter.$or = [{ name: { $regex: search, $options: "i" } }];
    }

    // ================================
    // 🔥 ROLE FILTERING
    // ================================
    if (!req.user || req.user.role === "user") {
        filter.status = "available"; // khách vãng lai và user chỉ xem được sản phẩm đang hoạt động
    } else if (req.user.role === "supplier") {
        // Supplier => chỉ xem được sản phẩm của mình
        filter.supplier_id = req.user._id;
    }

    // ADMIN => không chỉnh filter (được xem hết)

    const onSaleFilter = req.query.onSale === "true";
    const bestSellerFilter = req.query.bestSeller === "true";

    const pipeline = [
        { $match: filter },

        // JOIN Supplier
        {
            $lookup: {
                from: "suppliers",
                localField: "supplier_id",
                foreignField: "_id",
                as: "supplier"
            }
        },
        { $unwind: "$supplier" },

        // JOIN Category
        {
            $lookup: {
                from: "categories",
                localField: "category_id",
                foreignField: "_id",
                as: "category"
            }
        },
        { $unwind: "$category" },

        // ================================
        // PRICE LOGIC THEO ROLE
        // ================================
        {
            $lookup: {
                from: "prices",
                let: { pid: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$product_id", "$$pid"] }
                        }
                    },

                    // User chỉ được xem giá đang active
                    ...(!req.user || req.user.role === "user"
                        ? [{ $match: { is_active: true } }]
                        : []),

                    // Sort latest price first
                    { $sort: { created_at: -1 } },
                ],
                as: "prices"
            }
        },

        // Extract latest active price (for user and optional filters)
        {
            $addFields: {
                latest_price: {
                    $first: "$prices"
                }
            }
        },

        // --- FILTER onSale ---
        ...(onSaleFilter
            ? [{ $match: { "latest_price.discount_price": { $exists: true, $ne: null } } }]
            : []),

        // --- FILTER bestSeller ---
        ...(bestSellerFilter
            ? [{ $match: { sold_qty: { $gt: 0 } } }]
            : []),

        // JOIN images...
        {
            $lookup: {
                from: "images",
                let: { pid: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$product_id", "$$pid"] }
                                ]
                            }
                        }
                    },
                ],
                as: "images"
            }
        },
        {
            $lookup: {
                from: "inventory",
                localField: "_id",
                foreignField: "product_id",
                as: "inventory"
            }
        },
        {
            $addFields: {
                inventory: { $first: "$inventory" },
                stock_qty: {
                    $ifNull: [{ $first: "$inventory.stock" }, 0]
                }
            }
        },

        // SORT (ưu tiên sort theo bestSeller nếu có)
        {
            $sort: bestSellerFilter
                ? { sold_qty: -1 }                // sort by sold_qty desc
                : { [orderBy]: orderDirection }   // sort bình thường
        },


        // Pagination
        { $skip: (page - 1) * limit },
        { $limit: limit }
    ];

    // execute
    const [products, total] = await Promise.all([
        Product.aggregate(pipeline),
        Product.countDocuments(filter)
    ]);

    return res.status(200).json({
        status: "success",
        message: "Lấy danh sách sản phẩm thành công",
        data: {
            products,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
            },
        },
    });
});

exports.getProductsByCategoryValue = catchAsync(async (req, res, next) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 1000;
    const search = req.query.search?.trim() || '';
    const orderBy = req.query.order_by || 'created_at';
    const orderDirection = req.query.order_direction === 'desc' ? -1 : 1;
    const categoryValue = decodeURIComponent(req.query.category_value || '').trim();

    const category = await Category.findOne({ value: categoryValue });
    if (!category) {
        return next(new ApiError(404, 'Danh mục không tồn tại'));
    }
    const products = await Product.find({ category_id: category._id, status: 'available' })
        .sort({ [orderBy]: orderDirection })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

    if (products.length === 0) {
        return res.status(200).json({
            status: 'success',
            message: 'Không tìm thấy sản phẩm nào trong danh mục này',
            data: {
                products: [],
                pagination: {
                    total: 0,
                    totalPages: 0,
                    currentPage: page,
                },
            },
        });
    }

    // Get prices and images for each product
    await Promise.all(products.map(async (product) => {
        product.price = await Price.findOne({
            product_id: product._id, is_active: true,
        });
        product.images = await Image.find({ product_id: product._id, is_main: true });
    }));

    const total = await Product.countDocuments({ category_id: category._id, status: 'available' });

    return res.status(200).json({
        status: 'success',
        message: 'Lấy danh sách sản phẩm thành công',
        data: {
            products,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
            },
        },
    });
});

exports.getProductsByGroupValue = catchAsync(async (req, res, next) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 1000;
    const orderBy = req.query.order_by || 'created_at';
    const orderDirection = req.query.order_direction === 'desc' ? -1 : 1;
    const { group_value } = req.query;

    // Find categories with the given group_value
    const categories = await Category.find({ group_value: group_value }).select('_id');
    if (categories.length === 0) {
        return next(new ApiError(404, 'Nhóm danh mục không tồn tại'));
    }
    const categoryIds = categories.map(cat => cat._id);

    // Find products in these categories
    const products = await Product.find({ category_id: { $in: categoryIds }, status: 'available' }).
        sort({ [orderBy]: orderDirection }).
        skip((page - 1) * limit).
        limit(limit).
        lean();

    if (products.length === 0) {
        return ApiError(200, 'Không tìm thấy sản phẩm nào trong nhóm danh mục này', {
        });
    }
    // Get prices and images for each product
    await Promise.all(products.map(async (product) => {
        product.price = await Price.findOne({
            product_id: product._id, is_active: true,
        });
        product.images = await Image.find({ product_id: product._id, is_main: true });
    }));

    const total = await Product.countDocuments({ category_id: { $in: categoryIds }, status: 'available' });

    return res.status(200).json({
        status: 'success',
        message: 'Lấy danh sách sản phẩm thành công',
        data: {
            products,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
            },
        },

    });
});

exports.getProductById = catchAsync(async (req, res, next) => {
    let { productId } = req.params;
    const product = await Product.findById(productId).
        populate('category_id').
        populate('supplier_id').
        lean();
    if (!product) {
        return next(new ApiError(404, 'Sản phẩm không tìm thấy'));
    }
    product.price = await Price.findOne({
        product_id: product._id, is_active: true,
    });
    product.images = await Image.find({ product_id: product._id });
    logo = await Image.findOne({
        user_id: product.supplier_id._id,
    });
    product.supplier_id.logo = logo ? logo.image_url : null;

    res.status(200).json({
        status: 'success',
        message: 'Lấy thông tin sản phẩm thành công',
        data: {
            product
        }
    });
});

exports.createProduct = catchAsync(async (req, res, next) => {
    const { name, description, category_id, supplier_id, price } = req.body;
    if (!name || !category_id || !supplier_id || !price) {
        return next(new ApiError(400, 'Thiếu thông tin sản phẩm'));
    }

    const product = await Product.create({
        name,
        description,
        category_id,
        supplier_id
    });

    if (product) {
        const newPrice = await Price.create({
            product_id: product._id,
            base_price: price.base_price,
            discount_price: price.discount_price || null,
            start_date: price.start_date || Date.now(),
            end_date: price.end_date || null,
            is_active: true
        });
        if (!newPrice) {
            return next(new ApiError(500, 'Tạo giá sản phẩm thất bại'));
        }
        product.price = newPrice;
        // Tạo bản ghi tồn kho
        const inventory = await Inventory.create({
            product_id: product._id,
        });
        if (!inventory) {
            return next(new ApiError(500, 'Tạo bản ghi tồn kho thất bại'));
        }

    } else {
        return next(new ApiError(500, 'Tạo sản phẩm thất bại'));
    }
    res.status(201).json({
        status: 'success',
        message: 'Tạo sản phẩm thành công',
        data: {
            product
        }
    });
});

exports.updateProduct = catchAsync(async (req, res, next) => {
    const { productId } = req.params;
    const { name, stock_qty, status, description, category_id } = req.body;
    const price = req.body.price;

    if (!name && !stock_qty && !status && !description && !category_id) {
        return next(new ApiError(400, 'Trường cập nhật không hợp lệ'));
    }

    const updatedProduct = await Product.findByIdAndUpdate(productId,
        {
            name,
            stock_qty,
            status,
            description,
            category_id,
            updated_at: Date.now()
        }, { new: true });

    if (!updatedProduct) {
        return next(new ApiError(404, 'Sản phẩm không tìm thấy'));
    }

    // Cập nhật giá nếu base_price hoặc discount_price thay đổi
    const currentPrice = await Price.findOne({
        product_id: productId,
        is_active: true
    });
    if (price && (price.base_price !== currentPrice.base_price || price.discount_price !== currentPrice.discount_price)) {
        // Deactivate current price
        currentPrice.is_active = false;
        await currentPrice.save();
        // Create new price
        const newPrice = await Price.create({
            product_id: productId,
            base_price: price.base_price,
            discount_price: price.discount_price || null,
            start_date: price.start_date || Date.now(),
            end_date: price.end_date || null,
            is_active: price.is_active || true
        });
        if (!newPrice) {
            return next(new ApiError(500, 'Cập nhật giá sản phẩm thất bại'));
        }
    }

    res.status(200).json({
        status: 'success',
        message: 'Cập nhật sản phẩm thành công',
        data: {
            product: updatedProduct
        }
    });
});

exports.updateProductStatus = catchAsync(async (req, res, next) => {
    const { productId } = req.params;
    const status = req.body.productStatus ? req.body.productStatus : req.body.status;
    console.log(req.body);
    const validStatuses = ["rejected", "approved", "available", "out_of_stock", "discontinued", "hidden"];

    if (!validStatuses.includes(status)) {
        return next(new ApiError(400, 'Trạng thái sản phẩm không hợp lệ'));
    }
    const updatedProduct = await Product.findById(productId);
    if (!updatedProduct) {
        return next(new ApiError(404, 'Sản phẩm không tìm thấy'));
    }

    switch (status) {
        case "approved":
            if (updatedProduct.status !== "pending") {
                return next(new ApiError(400, 'Chỉ có thể duyệt sản phẩm ở trạng thái đang chờ'));
            }
            updatedProduct.status = "approved";
            approved_at = Date.now();
            break;
        case "rejected":
            if (updatedProduct.status !== "pending") {
                return next(new ApiError(400, 'Chỉ có thể từ chối sản phẩm ở trạng thái đang chờ'));
            }
            updatedProduct.status = "rejected";
            rejected_at = Date.now();
            break;
        default:
            updatedProduct.status = status;
    }

    await updatedProduct.save();
    res.status(200).json({
        status: 'success',
        message: 'Cập nhật trạng thái sản phẩm thành công',
        data: {
            product: updatedProduct
        }
    });
});
exports.deleteProduct = catchAsync(async (req, res, next) => {
    const { productId } = req.params;
    const deletedProduct = await Product.findByIdAndDelete(productId);
    if (!deletedProduct) {
        return next(new ApiError(404, 'Sản phẩm không tìm thấy'));
    }

    res.status(204).json({
        status: 'success',
        message: 'Xoá sản phẩm thành công'
    });
});

exports.importProducts = catchAsync(async (req, res, next) => {
    let products;
    if (!Array.isArray(req.body)) {
        products = [req.body];
    } else {
        products = req.body;
    }

    const createdProducts = [];
    const errors = [];

    for (let i = 0; i < products.length; i++) {
        const item = products[i];
        const {
            name,
            description,
            category_id,
            supplier_id,
            stock_qty,
            price
        } = item;

        // Validate từng item
        if (!name || !category_id || !supplier_id || stock_qty == null || !price?.base_price) {
            errors.push({
                index: i,
                message: 'Thiếu thông tin sản phẩm',
                data: item
            });
            continue;
        }

        try {
            // Tạo product
            const product = await Product.create({
                name,
                description,
                category_id,
                stock_qty,
                supplier_id
            });

            // Tạo price
            await Price.create({
                product_id: product._id,
                base_price: price.base_price,
                discount_price: price.discount_price || null,
                start_date: price.start_date || Date.now(),
                end_date: price.end_date || null,
                is_active: true
            });

            // Tạo image nếu có
            if (item.images && Array.isArray(item.images)) {

                for (let index = 0; index < item.images.length; index++) {
                    const imgUrl = item.images[index];

                    const imageAlt = imgUrl.split("/").pop();

                    await Image.create({
                        product_id: product._id,
                        image_url: imgUrl,
                        image_alt: imageAlt,
                        is_main: index === 0 || item.is_main === true
                    });
                }
            }


            createdProducts.push(product);

        } catch (err) {
            errors.push({
                index: i,
                message: err.message,
                data: item
            });
        }
    }

    return res.status(201).json({
        status: 'success',
        total: products.length,
        imported: createdProducts.length,
        failed: errors.length,
        createdProducts,
        errors
    });
});

exports.getSaleProducts = catchAsync(async (req, res, next) => {
    const limit = parseInt(req.query.limit, 10) || 10;
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "asc" ? 1 : -1;

    const pipeline = [
        // Chỉ user => chỉ lấy available
        { $match: { status: "available" } },

        // JOIN Supplier
        {
            $lookup: {
                from: "suppliers",
                localField: "supplier_id",
                foreignField: "_id",
                as: "supplier"
            }
        },
        { $unwind: "$supplier" },

        // JOIN Category
        {
            $lookup: {
                from: "categories",
                localField: "category_id",
                foreignField: "_id",
                as: "category"
            }
        },
        { $unwind: "$category" },

        // JOIN Prices (chỉ giá active)
        {
            $lookup: {
                from: "prices",
                let: { pid: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$product_id", "$$pid"] },
                            is_active: true
                        }
                    },
                    { $sort: { created_at: -1 } }
                ],
                as: "prices"
            }
        },

        // Lấy latest price
        {
            $addFields: {
                latest_price: { $first: "$prices" }
            }
        },

        // Chỉ lấy sản phẩm có discount
        {
            $match: {
                "latest_price.discount_price": { $exists: true, $ne: null }
            }
        },

        // JOIN images
        {
            $lookup: {
                from: "images",
                let: { pid: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$product_id", "$$pid"] }
                        }
                    }
                ],
                as: "images"
            }
        },

        // SORT + LIMIT
        { $sort: { [orderBy]: orderDirection } },
        { $limit: limit }
    ];

    const saleProducts = await Product.aggregate(pipeline);

    if (!saleProducts) {
        return next(new ApiError(404, 'Không tìm thấy sản phẩm khuyến mãi'));
    }

    req.saleProducts = saleProducts;
    next();
});

exports.getNewProducts = catchAsync(async (req, res, next) => {
    const limit = parseInt(req.query.limit, 10) || 8;
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "asc" ? 1 : -1;

    const pipeline = [
        // Chỉ user => chỉ lấy available
        { $match: { status: "available" } },

        // JOIN Supplier
        {
            $lookup: {
                from: "suppliers",
                localField: "supplier_id",
                foreignField: "_id",
                as: "supplier"
            }
        },
        { $unwind: "$supplier" },

        // JOIN Category
        {
            $lookup: {
                from: "categories",
                localField: "category_id",
                foreignField: "_id",
                as: "category"
            }
        },
        { $unwind: "$category" },

        // JOIN Prices (chỉ giá active)
        {
            $lookup: {
                from: "prices",
                let: { pid: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$product_id", "$$pid"] },
                            is_active: true
                        }
                    },
                    { $sort: { created_at: -1 } }
                ],
                as: "prices"
            }
        },

        // Lấy latest price
        {
            $addFields: {
                latest_price: { $first: "$prices" }
            }
        },

        // JOIN images
        {
            $lookup: {
                from: "images",
                let: { pid: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$product_id", "$$pid"] }
                        }
                    }
                ],
                as: "images"
            }
        },

        // SORT + LIMIT
        { $sort: { [orderBy]: orderDirection } },
        { $limit: limit }
    ];

    const newProducts = await Product.aggregate(pipeline);

    res.status(200).json({
        status: "success",
        message: "Lấy danh sách sản phẩm mới thành công",
        data: { newProducts, saleProducts: req.saleProducts }
    });
});

exports.getProductBySupplier = catchAsync(async (req, res, next) => {
    const supplierId = req.params.supplierId;
    const limit = parseInt(req.query.limit, 10) || 8;
    const orderBy = req.query.order_by || "created_at";
    const orderDirection = req.query.order_direction === "asc" ? 1 : -1;

    const pipeline = [
        // Chỉ user => chỉ lấy available
        { $match: { status: "available", supplier_id: new mongoose.Types.ObjectId(supplierId) } },

        // JOIN Supplier
        {
            $lookup: {
                from: "suppliers",
                localField: "supplier_id",
                foreignField: "_id",
                as: "supplier"
            }
        },
        { $unwind: "$supplier" },

        // JOIN Category
        {
            $lookup: {
                from: "categories",
                localField: "category_id",
                foreignField: "_id",
                as: "category"
            }
        },
        { $unwind: "$category" },

        // JOIN Prices (chỉ giá active)
        {
            $lookup: {
                from: "prices",
                let: { pid: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$product_id", "$$pid"] },
                            is_active: true
                        }
                    },
                    { $sort: { created_at: -1 } }
                ],
                as: "prices"
            }
        },

        // Lấy latest price
        {
            $addFields: {
                latest_price: { $first: "$prices" }
            }
        },

        // JOIN images
        {
            $lookup: {
                from: "images",
                let: { pid: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$product_id", "$$pid"] }
                        }
                    }
                ],
                as: "images"
            }
        },

        // SORT + LIMIT
        { $sort: { [orderBy]: orderDirection } },
        { $limit: limit }
    ];

    const products = await Product.aggregate(pipeline);

    res.status(200).json({
        status: "success",
        message: "Lấy danh sách sản phẩm đề xuất thành công",
        data: { products, }
    });
});

exports.searchProducts = catchAsync(async (req, res) => {
    const page = req.query.page ? parseInt(req.query.page, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 5;
    const skip = (page - 1) * limit;
    const orderBy = req.query.order_by || 'created_at';
    const orderDirection = req.query.order_direction === 'desc' ? -1 : 1;

    const keyword = decodeURIComponent(req.query.keyword || '').normalize('NFC').trim();


    if (!keyword) {
        return res.status(200).json({ products: [] });
    }

    const products = await Product.find({
        name: { $regex: keyword, $options: 'i' }
    }).limit(limit).skip(skip)
        .sort({ [orderBy]: orderDirection })
        .lean();

    // lấy ảnh chính
    await Promise.all(products.map(async (product) => {
        product.price = await Price.findOne({
            product_id: product._id, is_active: true,
        });
        product.images = await Image.find({ product_id: product._id });
    }));

    const total = await Product.countDocuments({
        name: { $regex: keyword, $options: 'i' }
    });

    res.status(200).json(
        {
            status: 'success',
            message: 'Tìm kiếm sản phẩm thành công',
            data: {
                products,
                pagination: {
                    total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: page,
                }
            }
        });
});

exports.getProductStatistics = catchAsync(async (req, res) => {
    console.log("getProductStatistics");

    const { type = "month", year, month } = req.query;

    if (!year) {
        return res.status(400).json({ status: "error", message: "Thiếu năm thống kê" });
    }

    // ===== DATE RANGE =====
    const endOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
    let startDate, endDate;

    if (type === "month") {
        startDate = new Date(year, month - 1, 1);
        endDate = endOfDay(new Date(year, month, 0));
    } else if (type === "year") {
        startDate = new Date(`${year}-01-01`);
        endDate = endOfDay(new Date(`${year}-12-31`));
    }

    // ===== TOTAL PRODUCTS =====
    let productFilter = {};
    if (req.user.role === "supplier") {
        productFilter.supplier_id = new mongoose.Types.ObjectId(req.user._id);
    }
    const totalProducts = await Product.countDocuments(productFilter);

    // ===== PIPELINE CHUNG =====
    const matchPipeline = [
        { $lookup: { from: "orders", localField: "order_id", foreignField: "_id", as: "order" } },
        { $unwind: "$order" },
        { $match: { "order.order_date": { $gte: startDate, $lte: endDate } } },
        { $lookup: { from: "products", localField: "product_id", foreignField: "_id", as: "product" } },
        { $unwind: "$product" },
        ...(req.user.role === "supplier" ? [{ $match: { "product.supplier_id": new mongoose.Types.ObjectId(req.user._id) } }] : [])
    ];

    // ===== TOTAL SOLD =====
    const totalSoldAgg = await OrderDetail.aggregate([
        ...matchPipeline,
        { $group: { _id: null, totalSold: { $sum: "$quantity" } } }
    ]);
    const totalSold = totalSoldAgg[0]?.totalSold || 0;

    // ===== TOP 10 PRODUCTS =====
    const topProductsAgg = await OrderDetail.aggregate([
        ...matchPipeline,
        { $group: { _id: "$product._id", name: { $first: "$product.name" }, totalSold: { $sum: "$quantity" } } },
        { $sort: { totalSold: -1 } },
        { $limit: 10 }
    ]);

    // ===== CHART =====
    let chart = [];
    if (type === "month") {
        chart = await OrderDetail.aggregate([
            ...matchPipeline,
            {
                $group: {
                    _id: { day: { $dayOfMonth: "$order.order_date" } },
                    totalSold: { $sum: "$quantity" }
                }
            },
            { $sort: { "_id.day": 1 } },
            { $project: { _id: 0, label: { $toString: "$_id.day" }, totalSold: 1 } }
        ]);
    } else if (type === "year") {
        chart = await OrderDetail.aggregate([
            ...matchPipeline,
            {
                $group: {
                    _id: { month: { $month: "$order.order_date" } },
                    totalSold: { $sum: "$quantity" }
                }
            },
            { $sort: { "_id.month": 1 } },
            {
                $project: {
                    _id: 0,
                    label: {
                        $concat: [
                            { $cond: [{ $lt: ["$_id.month", 10] }, { $concat: ["0", { $toString: "$_id.month" }] }, { $toString: "$_id.month" }] },
                            "/",
                            year
                        ]
                    },
                    totalSold: 1
                }
            }
        ]);
    }

    // Lấy danh sách sản phẩm của supplier trước
    let supplierProductIds = [];
    if (req.user.role === "supplier") {
        supplierProductIds = await Product.find({ supplier_id: req.user._id }).distinct("_id");
    }

    // ===== REVIEW STATISTICS =====
    const reviewAgg = await Review.aggregate([
        { $lookup: { from: "orders", localField: "order_id", foreignField: "_id", as: "order" } },
        { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } }, // giữ review không có order
        {
            $match: {
                $or: [
                    { "order.order_date": { $gte: startDate, $lte: endDate } },
                    { "order": { $eq: null } } // review không liên quan order
                ]
            }
        },
        ...(req.user.role === "supplier"
            ? [{ $match: { target_type: "Product", target_id: { $in: supplierProductIds } } }]
            : []),
        { $group: { _id: null, totalReviews: { $sum: 1 }, totalReviewedProducts: { $addToSet: "$target_id" } } },
        { $addFields: { totalReviewedProducts: { $size: "$totalReviewedProducts" } } }
    ]);

    const reviewStats = reviewAgg[0] || { totalReviews: 0, totalReviewedProducts: 0 };

    // ===== REPORT STATISTICS =====
    let reportStats = { totalReports: 0, totalReportedProducts: 0 };

    const matchSupplier = req.user.role === "supplier"
        ? { supplier_id: new mongoose.Types.ObjectId(req.user._id) }
        : {};

    const reportAgg = await Report.aggregate([
        { $match: matchSupplier },
        {
            $group: {
                _id: null,
                totalReports: { $sum: 1 },
                totalReportedProducts: { $addToSet: "$product_id" }
            }
        },
        { $addFields: { totalReportedProducts: { $size: "$totalReportedProducts" } } }
    ]);

    reportStats = reportAgg[0] || reportStats;



    return res.status(200).json({
        status: "success",
        data: {
            summary: { totalProducts, totalSold },
            topProducts: topProductsAgg,
            chart,
            reviews: reviewStats,
            reports: reportStats
        }
    });
});
