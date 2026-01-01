import createApiClient from '../services/api.service.js';

export default class PaymentService {
    constructor(baseURL = '/api/v1/payment') {
        this.api = createApiClient(baseURL);
    }

    // ✔ tạo thanh toán VNPay
    async createVnPayPayment(amount, orderId, userId) {
        try {
            const response = await this.api.json.post('/create/vnpay', {
                amount,
                order_id: orderId,
                user_id: userId,
            });
            return response.data;
        } catch (err) {
            return err.response?.data || { status: "error", message: "VNPay error" };
        }
    }

    // ✔ COD
    async createCodPayment(amount, orderId, userId) {
        try {
            const response = await this.api.json.post('/create/cod', {
                amount,
                order_id: orderId,
                user_id: userId,
            });
            return response.data;
        } catch (err) {
            return err.response?.data || { status: "error", message: "COD error" };
        }
    }

    // ✔ verify (nếu muốn tự verify)
    async verifyPayment(queryParams) {
        try {
            const response = await this.api.json.get('/return', { params: queryParams });
            return response.data;
        } catch (err) {
            return err.response?.data || { message: "Lỗi verify payment" };
        }
    }
}
