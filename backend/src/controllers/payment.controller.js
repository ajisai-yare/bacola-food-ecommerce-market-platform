const ApiError = require('../utils/error.util');
const catchAsync = require('../utils/catchAsync.util');
const crypto = require("crypto");
const qs = require("qs");
const moment = require("moment");


const Payment = require('../models/payment.model');

exports.createPaymentUrl = async (req, res) => {
    const orderId = req.body.order_id;
    const amount = req.body.amount;
    process.env.TZ = "Asia/Ho_Chi_Minh";

    const date = new Date();
    const createDate = moment(date).format("YYYYMMDDHHmmss");

    const txnRef = moment().format("DDHHmmss");

    const payment = await Payment.create({
        order_id: orderId,
        user_id: req.user._id,
        amount,
        method: "vnpay",
        status: "pending",
        created_at: new Date(),
        txnRef: txnRef
    });

    const ipAddr = req.headers["x-forwarded-for"] || req.connection.remoteAddress || "127.0.0.1";

    const tmnCode = process.env.VNPAY_TMN_CODE;
    const secretKey = process.env.VNPAY_HASH_SECRET;
    const vnpUrl = process.env.VNPAY_URL;
    const returnUrl = process.env.VNPAY_RETURN_URL;

    let vnp_Params = {
        vnp_Version: "2.1.0",
        vnp_Command: "pay",
        vnp_TmnCode: tmnCode,
        vnp_Amount: amount * 100,
        vnp_CurrCode: "VND",
        vnp_TxnRef: moment().format("DDHHmmss"),
        vnp_OrderInfo: `Thanh toan don hang ${orderId}`,
        vnp_OrderType: "other",
        vnp_ReturnUrl: returnUrl,
        vnp_IpAddr: ipAddr,
        vnp_CreateDate: createDate,
        vnp_Locale: "vn",
    };

    // 1️⃣ Sort + encode style VNPay
    vnp_Params = sortObject(vnp_Params);

    // 2️⃣ Stringify để hash
    const signData = qs.stringify(vnp_Params, { encode: false });

    const hmac = crypto.createHmac("sha512", secretKey);
    const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

    vnp_Params["vnp_SecureHash"] = signed;

    // 3️⃣ Tạo URL thanh toán
    const paymentUrl =
        vnpUrl + "?" + qs.stringify(vnp_Params, { encode: true });

    return res.status(200).json({
        status: "success",
        data: {
            paymentUrl,
            paymentId: payment._id
        }
    });
};




// Xử lý redirect từ VNPay hoặc mô phỏng
exports.vnpayReturn = async (req, res) => {
    const secretKey = process.env.VNPAY_HASH_SECRET;

    // Copy params từ VNPay
    const vnp_Params = { ...req.query };

    const secureHash = vnp_Params["vnp_SecureHash"];

    // Xóa 2 trường hash trước khi ký lại
    delete vnp_Params["vnp_SecureHash"];
    delete vnp_Params["vnp_SecureHashType"];

    // 1️⃣ Sort params (giống hình)
    const sortedKeys = Object.keys(vnp_Params).sort();
    const searchParams = new URLSearchParams();

    sortedKeys.forEach((key) => {
        const value = vnp_Params[key];
        if (value !== null && value !== undefined && value !== "") {
            searchParams.append(key, value.toString());
        }
    });

    // 2️⃣ Tạo chuỗi ký (KHÔNG có dấu ?)
    const signData = searchParams.toString();

    const hash = crypto
        .createHmac("sha512", secretKey)
        .update(Buffer.from(signData, "utf-8"))
        .digest("hex");

    // 3️⃣ So sánh chữ ký
    if (secureHash !== hash) {
        return res.send(`
        <script>
            window.opener.postMessage({
                type: "vnpay_return",
                status: "failed_sign"
            }, "*");
            window.close();
        </script>
        `);
    }

    // ✔ Hợp lệ
    return res.send(`
    <script>
        window.opener.postMessage({
            type: "vnpay_return",
            status: "success",
            orderId: "${vnp_Params.vnp_TxnRef}"
        }, "*");
        window.close();
    </script>
    `);
};


exports.vnpayIPN = catchAsync(async (req, res) => {
    try {
        const vnpData = req.query;
        const vnpSecureHash = vnpData.vnp_SecureHash;
        delete vnpData.vnp_SecureHash;
        delete vnpData.vnp_SecureHashType;

        const secretKey = process.env.VNPAY_HASH_SECRET;
        const signData = qs.stringify(sortObject(vnpData), { encode: false });
        const hmac = crypto.createHmac("sha512", secretKey);
        const checkSum = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

        if (checkSum === vnpSecureHash) {
            const payment = await Payment.findOne({ txnRef: vnpData.vnp_TxnRef });
            if (!payment) return res.status(404).send("Payment not found");

            if (vnpData.vnp_ResponseCode === "00") {
                payment.status = "success";
                payment.paid_at = new Date();
                payment.transaction_code = vnpData.vnp_TransactionNo;
                payment.bank_code = vnpData.vnp_BankCode;
            } else {
                payment.status = "failed";
            }
            await payment.save();
            return res.status(200).send("OK");
        } else {
            return res.status(400).send("Invalid signature");
        }
    } catch (err) {
        console.error(err);
        return res.status(500).send("Error processing IPN");
    }
});

exports.updatePaymentStatus = catchAsync(async (req, res, next) => {
    const { status } = req.body;
    const payment = await Payment.findByIdAndUpdate(req.params.paymentId, { status }, { new: true, runValidators: true });
    if (!payment) {
        return next(new ApiError(404, 'Không tìm thấy giao dịch thanh toán'));
    }
    res.status(200).json({
        status: 'success',
        message: "Cập nhật trạng thái thanh toán thành công",
        data: {
            payment
        }
    });
});

// Tạo giao dịch thanh toán COD cho đơn hàng của chính mình
exports.createCODPayment = catchAsync(async (req, res) => {
    const { amount } = req.body;
    const user_id = req.body?.user_id ? req.body.user_id : req.user._id;
    const payment = await Payment.create({
        user_id: user_id,
        amount,
        method: "cod",
        status: "pending",
    });
    res.status(201).json({
        status: "success",
        message: "Tạo giao dịch thanh toán COD thành công",
        data: {
            payment
        }
    });
});

// Hàm sắp xếp object theo key
function sortObject(obj) {
    let sorted = {};
    let keys = Object.keys(obj).sort();

    keys.forEach((key) => {
        sorted[key] = encodeURIComponent(obj[key]).replace(/%20/g, "+");
    });

    return sorted;
}
