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

    async updateOrderStatus(orderId, status) {
        try {
            const response = await this.api.json.patch(`/${orderId}/status`, { status: status });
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
};

