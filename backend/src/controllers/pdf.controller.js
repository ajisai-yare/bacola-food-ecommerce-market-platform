const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const mongoose = require("mongoose");
const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");
const Order = require('../models/order.model');
const Supplier = require('../models/supplier.model');
const path = require("path");

exports.exportOrderPDF = catchAsync(async (req, res, next) => {
    const orderId = req.params.orderId;
    const supplierId = req.user._id;

    // ====== FONT PATH ======
    const fontRegular = path.join(__dirname, "../asset/fonts/Inter_18pt-Regular.ttf");
    const fontBold = path.join(__dirname, "../asset/fonts/Inter_18pt-Bold.ttf");

    // ====== FILTER ======
    const filter = { _id: new mongoose.Types.ObjectId(orderId) };

    const supplierFilter = req.user.role === "supplier"
        ? [{
            $match: {
                "order_details.product.supplier_id": req.user._id
            }
        }]
        : [];

    // ====== PIPELINE ======
    const pipeline = [
        { $match: filter },
        {
            $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                pipeline: [{ $project: { _id: 1, name: 1, email: 1 } }],
                as: "user"
            }
        },
        { $unwind: "$user" },
        {
            $lookup: {
                from: "shippinginfo",
                localField: "shipping_id",
                foreignField: "_id",
                as: "shipping"
            }
        },
        { $unwind: { path: "$shipping", preserveNullAndEmptyArrays: true } },
        {
            $lookup: {
                from: "payments",
                localField: "payment_id",
                foreignField: "_id",
                as: "payment"
            }
        },
        { $unwind: { path: "$payment", preserveNullAndEmptyArrays: true } },
        {
            $lookup: {
                from: "vouchers",
                localField: "voucher_id",
                foreignField: "_id",
                as: "voucher"
            }
        },
        { $unwind: { path: "$voucher", preserveNullAndEmptyArrays: true } },
        {
            $lookup: {
                from: "orderdetails",
                localField: "_id",
                foreignField: "order_id",
                as: "order_details"
            }
        },
        { $unwind: "$order_details" },
        {
            $lookup: {
                from: "products",
                localField: "order_details.product_id",
                foreignField: "_id",
                pipeline: [
                    { $project: { _id: 1, name: 1, supplier_id: 1, category_id: 1 } }
                ],
                as: "order_details.product"
            }
        },
        { $unwind: "$order_details.product" },
        {
            $lookup: {
                from: "images",
                let: { pid: "$order_details.product._id" },
                pipeline: [
                    { $match: { $expr: { $eq: ["$product_id", "$$pid"] } } },
                ],
                as: "order_details.product.images"
            }
        },
        ...supplierFilter,
        {
            $group: {
                _id: "$_id",
                user: { $first: "$user" },
                shipping: { $first: "$shipping" },
                payment: { $first: "$payment" },
                voucher: { $first: "$voucher" },
                status: { $first: "$status" },
                order_date: { $first: "$order_date" },
                subtotal: { $first: "$subtotal" },
                discount: { $first: "$discount" },
                shipping_fee: { $first: "$shipping_fee" },
                total_amount: { $first: "$total_amount" },
                order_details: { $push: "$order_details" }
            }
        }
    ];

    const result = await Order.aggregate(pipeline);
    const order = result[0];
    if (!order) return next(new ApiError(404, "Đơn hàng không tồn tại"));

    // ===== SELECT SUPPLIER INFO =====
    const supplier = await Supplier.findById(supplierId).select("store_name address contact_phone");

    // ====== CREATE PDF ======
    const doc = new PDFDocument({ size: "A5", margin: 25 });

    // Register font in THIS doc instance
    doc.registerFont("Inter", fontRegular);
    doc.registerFont("Inter-Bold", fontBold);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=order-${orderId}.pdf`);
    doc.pipe(res);

    // ===== HEADER =====
    const startY = doc.y;

    // --- LEFT SECTION (Logo + Title) ---
    doc.image('src\\asset\\fonts\\images\\logo.png', 20, startY, { height: 50 });

    // --- RIGHT SECTION (QR + Info) ---
    const qrImage = await QRCode.toDataURL(`OrderId: ${order._id}`);
    doc.image(Buffer.from(qrImage.split(",")[1], "base64"), 350, startY, { width: 60 });

    // Move cursor xuống dưới header
    doc.moveDown(5);
    // ===== ORDER INFO =====
    doc.font("Inter").fontSize(9);
    doc.text(`Mã đơn hàng: ${order._id}`, 20);
    doc.text(`Ngày đặt: ${new Date(order.order_date).toLocaleDateString("vi-VN")}`, 20);
    doc.moveDown(2);

    // ===== SELLER + SHIPPING INFO (2 COLUMNS FIXED) =====
    const infoStartY = doc.y;

    // LEFT COLUMN: SELLER
    doc.font("Inter-Bold").fontSize(12).text("THÔNG TIN NGƯỜI BÁN", 20, infoStartY, {
        width: 160
    });
    doc.font("Inter").fontSize(9);
    doc.text(`Cửa hàng: ${supplier.store_name}`, 20, infoStartY + 20, { width: 160 });
    doc.text(`Địa chỉ: ${supplier.address}`, 20, doc.y, { width: 160 });
    doc.text(`SĐT: ${supplier.contact_phone}`, 20, doc.y, { width: 160 });

    // RIGHT COLUMN: SHIPPING
    doc.font("Inter-Bold").fontSize(12).text("THÔNG TIN NHẬN HÀNG", 220, infoStartY, {
        width: 160
    });
    doc.font("Inter").fontSize(9);
    doc.text(`Người nhận: ${order.shipping?.receiver_name}`, 220, infoStartY + 20, { width: 160 });
    doc.text(`Số điện thoại: ${order.shipping?.phone}`, 220, doc.y, { width: 160 });
    doc.text(`Địa chỉ: ${order.shipping?.address}`, 220, doc.y, { width: 160 });

    // FIXED HEIGHT: Move cursor down manually
    doc.y = infoStartY + 90; // chiều cao cố định cho 2 khối
    doc.moveDown(1);

    // ===== PRODUCTS =====
    doc.font("Inter-Bold").fontSize(12).text("SẢN PHẨM", 20);
    doc.moveDown(0.5);

    // Lưu tọa độ Y hiện tại
    const productStartY = doc.y;

    // Header 1 dòng
    doc.fontSize(10).font("Inter");
    doc.text("Tên sản phẩm", 20, productStartY);
    doc.text("Số lượng", 200, productStartY);
    doc.text("Đơn giá", 280, productStartY);


    // Sau khi viết xong header
    doc.moveDown(0.3);

    // Kẻ gạch
    doc.moveTo(10, doc.y).lineTo(390, doc.y).stroke();
    doc.moveDown(0.3);

    // Duyệt từng sản phẩm
    order.order_details.forEach((item) => {
        const y = doc.y;
        doc.font("Inter");
        doc.fontSize(9);
        doc.text(item.product.name, 50, y, { width: 130 });
        doc.text(item.quantity.toString(), 200, y);
        doc.text(item.base_price.toLocaleString("vi-VN") + "₫", 280, y);
        doc.moveDown(0.5);
    });

    // ===== TOTAL =====
    doc.moveDown(1);

    let y = doc.y; // Lưu vị trí Y hiện tại

    doc.font("Inter").fontSize(10).text("Tiền thu người nhận:", 20, y);

    doc.font("Inter-Bold").fontSize(13).text(
        `${order.total_amount.toLocaleString("vi-VN")}₫`,
        200, // vị trí bên phải
        y,
        { width: 200, align: "right" }
    );


    doc.moveDown(3);
    doc.font("Inter").fontSize(10).text("Cảm ơn bạn đã mua hàng!", { align: "center" });

    doc.end();

});
