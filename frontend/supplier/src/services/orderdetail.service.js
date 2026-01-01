import createApiClient from '../services/api.service.js';

export default class OrderDetailService {
    constructor(baseURL = '/api/v1/order-detail') {
        this.api = createApiClient(baseURL);
    }

    async createOrderDetails(cartId, orderId) {
        try {
            const response = await this.api.json.post(`/`, {
                cartId: cartId,
                orderId: orderId,
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}