import createApiClient from '../services/api.service.js';

export default class ReportService {
    constructor(baseURL = '/api/v1/report') {
        this.api = createApiClient(baseURL);
    }

    async getAllReports(params = {}) {
        try {
            const response = await this.api.json.get('/', { params });
            return response.data;
        }
        catch (error) {
            throw error.response.data;
        }
    }

    async updateReportStatus(reportId, productId, data) {
        try {
            const response = await this.api.json.patch(`/${reportId}/${productId}`, data);
            return response.data;
        }
        catch (error) {
            throw error.response.data;
        }
    }
}