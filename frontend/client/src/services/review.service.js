import createApiClient from '../services/api.service.js';

export default class ReviewService {
    constructor(baseURL = '/api/v1/review') {
        this.api = createApiClient(baseURL);
    }

    async getProductReviews(productId, status = 'active', params = {}) {
        try {
            const response = await this.api.json.get(`/product/${productId}`, {
                status: status,
                ...params
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async reviewProducts(targetType, targetId, comment, rating, orderId = null) {
        try {
            const respinse = await this.api.json.post(`/${targetType}/${targetId}`, {
                comment,
                rating,
                orderId: orderId,
            });
            return respinse.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateReview(targetType, targetId, reviewId, data) {
        try {
            const response = await this.api.json.patch(`/${targetType}/${targetId}/${reviewId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async deleteReview(targetType, targetId, reviewId,) {
        try {
            const response = await this.api.json.delete(`/${targetType}/${targetId}/${reviewId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}