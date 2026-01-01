import createApiClient from '../services/api.service.js';

export default class VoucherService {
    constructor(baseURL = '/api/v1/voucher') {
        this.api = createApiClient(baseURL);
    }

    async getAllVouchers(params = {}) {
        try {
            const response = await this.api.json.get(`/`, { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async createVoucher(data) {
        try {
            const response = await this.api.json.post(`/`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateVoucher(voucherId, data) {
        try {
            const response = await this.api.json.patch(`/${voucherId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async deleteVoucher(voucherId) {
        try {
            const response = await this.api.json.delete(`/${voucherId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}