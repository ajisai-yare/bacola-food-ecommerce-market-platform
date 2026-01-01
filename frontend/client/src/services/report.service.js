import createApiClient from '../services/api.service.js';

export default class ReportService {
    constructor(baseURL = '/api/v1/report') {
        this.api = createApiClient(baseURL);
    }

    async createProductReport(productId, data) {
        try {
            const response = await this.api.json.post(`/product/${productId}`, data);
            return response.data;
        } catch (error) {
            console.error('Error creating product report:', error);
            throw error;
        }
    }
}