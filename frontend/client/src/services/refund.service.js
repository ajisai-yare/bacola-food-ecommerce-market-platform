import createApiClient from '../services/api.service.js';

export default class ImageService {
    constructor(baseURL = '/api/v1/refund') {
        this.api = createApiClient(baseURL);
    }

    async createRefund(orderId, data) {
        try {
            const response = await this.api.formData.post(`/${orderId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

}
