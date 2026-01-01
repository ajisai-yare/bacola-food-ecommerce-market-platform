const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const { filterPayload } = require('../utils/extract.util');
const fs = require('fs');
const XLSX = require('xlsx');

const Category = require('../models/category.model');
const { group } = require('console');

// ----- FOR ALL USERS -----
// All users can see list of categories and category details
exports.getAllCategories = catchAsync(async (req, res, next) => {
    const page = req.query.page ? parseInt(req.query.page, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : undefined;
    const orderBy = req.query.order_by || 'created_at';
    const orderDirection = req.query.order_direction === 'asc' ? 1 : -1;
    const search = req.query.search?.trim() || '';
    const filter = search
        ? {
            $or: [
                { name: { $regex: search, $options: 'i' } },
                { group: { $regex: search, $options: 'i' } },
            ],
        }
        : {};

    const categories = await Category.find(filter)
        .sort({ [orderBy]: orderDirection })
        .skip((page - 1) * limit)
        .limit(limit);

    if (categories.length === 0) {
        return res.status(200).json({
            status: 'success',
            message: 'Không tìm thấy danh mục nào',
            data: {
                categories: [],
                pagination: {
                    total: 0,
                    totalPages: 0,
                    currentPage: page,
                },
            },
        });
    }

    const total = await Category.countDocuments(filter);


    return res.status(200).json({
        status: 'success',
        message: 'Lấy danh sách danh mục thành công',
        data: {
            categories,
            pagination: {
                total,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
            },
        },
    });
});

exports.getCategoryById = catchAsync(async (req, res, next) => {
    const category = await Category.findById(req.params.categoryId);
    if (!category) {
        return next(new ApiError(404, "Không tìm thấy danh mục với ID đã cho"));
    }
    res.status(200).json({
        status: "success",
        message: "Lấy danh mục thành công",
        data: {
            category: category
        }
    });
});


// ----- FOR ADMIN -----
// Admin can create, delete categories
exports.createCategory = catchAsync(async (req, res, next) => {
    const filter = filterPayload(req.body, []);

    const newCategory = await Category.create(filter);
    if (!newCategory) {
        return next(new ApiError(500, "Tạo danh mục thất bại"));
    }
    res.status(201).json({
        status: "success",
        message: "Tạo danh mục thành công",
        data: {
            category: newCategory
        }
    });
});

exports.updateCategory = catchAsync(async (req, res, next) => {
    const filter = filterPayload(req.body, []);
    const updatedCategory = await Category.findByIdAndUpdate(
        req.params.categoryId,
        filter,
        { new: true, runValidators: true }
    );
    if (!updatedCategory) {
        return next(new ApiError(404, "Không tìm thấy danh mục với ID đã cho"));
    }
    res.status(200).json({
        status: "success",
        message: "Cập nhật danh mục thành công",
        data: {
            category: updatedCategory
        }
    });
});

exports.deleteCategoryById = catchAsync(async (req, res, next) => {
    await Category.findByIdAndDelete(req.params.categoryId);
    res.status(200).json({
        status: "success",
        message: "Xóa danh mục thành công",
    });
});

exports.importCategories = async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ status: "error", message: "Không có file nào được tải lên!" });
        }

        let categories = [];

        // Nếu là Excel (.xlsx)
        if (file.mimetype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
            const workbook = XLSX.readFile(file.path);
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            categories = XLSX.utils.sheet_to_json(sheet);
        } else if (file.mimetype === "application/json" || file.originalname.endsWith(".json")) {
            // Nếu là JSON
            const raw = fs.readFileSync(file.path, "utf-8");
            categories = JSON.parse(raw);
        } else {
            return res.status(400).json({ status: "error", message: "Định dạng file không hợp lệ!" });
        }

        // Kiểm tra dữ liệu
        if (!Array.isArray(categories) || categories.length === 0) {
            return res.status(400).json({ status: "error", message: "File không có dữ liệu hợp lệ!" });
        }

        // Ghi vào MongoDB
        await Category.insertMany(categories);
        fs.unlinkSync(file.path); // xoá file tạm
        res.status(201).json({
            status: "success",
            message: `Đã nhập ${categories.length} danh mục thành công!`,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "error", message: "Không thể nhập dữ liệu!", error: error.message });
    }
};

exports.getCategoriesGrouped = async (req, res) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit, 10) : 1000;
        const categories = await Category.aggregate([
            {
                $group: {
                    _id: "$group",
                    items: {
                        $push: {
                            _id: "$_id",
                            name: "$name",
                            value: "$value",
                            group: "$group",
                            created_at: "$created_at",
                        },
                    },
                },
            },
            { $sort: { _id: 1 } },
            { $limit: limit },
        ]);

        res.status(200).json({
            status: "success",
            message: "Lấy danh mục theo nhóm thành công",
            data: {
                categories,
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            status: "error",
            message: "Lấy danh mục theo nhóm thất bại",
        });
    }
};