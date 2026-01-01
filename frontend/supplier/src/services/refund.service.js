import createApiClient from '../services/api.service.js';

export default class ImageService {
    constructor(baseURL = '/api/v1/refund') {
        this.api = createApiClient(baseURL);
    }

    async updateRefundStatus(refundId, status) {
        try {
            const response = await this.api.json.patch(`/${refundId}/status`, {
                status: status,
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

}
