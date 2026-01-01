import createApiClient from '../services/api.service.js';

export default class OrderService {
    constructor(baseURL = '/api/v1/order') {
        this.api = createApiClient(baseURL);
    }

    async getOrderById(orderId, params = {}) {
        try {
            const response = await this.api.json.get(`/${orderId}`, { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async createOrder(orderData) {
        try {
            const response = await this.api.json.post('/', orderData);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateOrder(orderId, data) {
        try {
            const response = await this.api.json.patch(`/${orderId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateOrderStatus(orderId, status, cancel_reason = null) {
        try {
            const response = await this.api.json.patch(`/${orderId}/status`, {
                status,
                cancel_reason
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getMyOrders() {
        try {
            const response = await this.api.json.get('/me');
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}