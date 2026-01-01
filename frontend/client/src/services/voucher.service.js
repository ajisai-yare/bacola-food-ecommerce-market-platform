import createApiClient from '../services/api.service.js';

export default class VoucherService {
    constructor(baseURL = '/api/v1/voucher') {
        this.api = createApiClient(baseURL);
    }

    async getAllVouchers(params = {}) {
        try {
            const response = await this.api.json.get('/', { params });
            return response.data;
        } catch (error) {
            console.error('Error fetching vouchers:', error);
            throw error;
        }
    }

}
