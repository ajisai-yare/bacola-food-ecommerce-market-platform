import createApiClient from '../services/api.service.js';

export default class ReviewService {
    constructor(baseURL = '/api/v1/review') {
        this.api = createApiClient(baseURL);
    }

    async getAllProductReviews(params = {}) {
        try {
            const response = await this.api.json.get(`/product`, { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getProductReviews(productId, params = {}) {
        try {
            const response = await this.api.json.get(`/product/${productId}/detail`, { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateReviewStatus(targetType, targetId, reviewId, newStatus) {
        try {
            const response = await this.api.json.patch(
                `/${targetType}/${targetId}/${reviewId}`,
                { status: newStatus }
            );
            return response.data;
        }
        catch (err) {
            return err.response.data;
        }
    }
}