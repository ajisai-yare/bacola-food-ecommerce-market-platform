import createApiClient from '../services/api.service.js';

export default class OrderService {
    constructor(baseURL = '/api/v1/order') {
        this.api = createApiClient(baseURL);
    }

    async getAllOrders(params = {}) {
        try {
            const response = await this.api.json.get('/', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getOrderById(orderId, params = {}) {
        try {
            const response = await this.api.json.get(`/${orderId}`, { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async createOrder(userId) {
        try {
            const response = await this.api.json.post('/', {
                user_id: userId,
            });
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

    async updateOrderStatus(orderId, status, cancel_reason = '') {
        try {
            const response = await this.api.json.patch(`/${orderId}/status`, { status: status, cancel_reason: cancel_reason });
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

    async exportOrderPDF(orderId) {
        try {
            const response = await this.api.json.get(`/${orderId}/pdf`, {
                responseType: 'blob',
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getOrderStatistics(type, year, month) {
        try {
            const response = await this.api.json.get('/statistics', {
                params: { type: type, year: year, month: month },
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}