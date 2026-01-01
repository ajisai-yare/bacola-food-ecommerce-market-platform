import createApiClient from '../services/api.service.js';

export default class ShippingInfoService {
    constructor(baseURL = '/api/v1/shipping-info') {
        this.api = createApiClient(baseURL);
    }

    async getMyShippingInfos(params = {}) {
        try {
            const response = await this.api.json.get('/me', { params });
            return response.data;
        } catch (error) {
            return error.response.data;
        }
    }

    async getMyDefaultShippingInfo() {
        try {
            const response = await this.api.json.get('/me/default');
            return response.data;
        } catch (error) {
            return error.response.data;
        }
    }

    async addMyShippingInfo(data) {
        try {
            const response = await this.api.json.post('/me', data);
            return response.data;
        } catch (error) {
            return error.response.data;
        }
    }

    async updateMyShippingInfo(shippingInfoId, data) {
        try {
            const response = await this.api.json.patch(`/me/${shippingInfoId}`, data);
            return response.data;
        } catch (error) {
            return error.response.data;
        }
    }

    async deleteMyShippingInfo(shippingInfoId) {
        try {
            const response = await this.api.json.delete(`/me/${shippingInfoId}`);
            return response.data;
        } catch (error) {
            return error.response.data;
        }
    }

}
