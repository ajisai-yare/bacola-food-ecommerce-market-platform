import createApiClient from '../services/api.service.js';

export default class OrderDetailService {
    constructor(baseURL = '/api/v1/order-detail') {
        this.api = createApiClient(baseURL);
    }

    async createOrderDetails(orderId, supplierId, orderDetails) {
        try {
            const response = await this.api.json.post(`/${orderId}`,

                { supplier_id: supplierId, order_details: orderDetails }
            );
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}