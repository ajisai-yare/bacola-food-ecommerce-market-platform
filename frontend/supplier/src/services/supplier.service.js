import createApiClient from '../services/api.service.js';

export default class ShippingInfoService {
    constructor(baseURL = '/api/v1/supplier') {
        this.api = createApiClient(baseURL);
    }

    async getSupplier(supplierId) {
        try {
            const response = await this.api.json.get(`/${supplierId}`);
            return response.data;
        } catch (error) {
            return error.response.data;
        }
    }

    async updateSupplier(supplierId, data) {
        try {
            const response = await this.api.json.patch(`/${supplierId}`, data);
            return response.data;
        } catch (error) {
            return error.response.data;
        }
    }

    async uploadLogo(supplierId, data) {
        try {
            const response = await this.api.formData.patch(`/avatar/${supplierId}`, data);
            return response.data;
        } catch (error) {
            return error.response.data;
        }

    }
}