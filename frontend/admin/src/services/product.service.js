import createApiClient from '../services/api.service.js';

export default class ProductService {
    constructor(baseURL = '/api/v1/product') {
        this.api = createApiClient(baseURL);
    }

    async getAllProducts(params = {}) {
        try {
            const response = await this.api.json.get('/', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getProductById(productId) {
        try {
            const response = await this.api.json.get(`/${productId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async createProduct(data) {
        try {
            const response = await this.api.json.post('/', data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateProduct(productId, data) {
        try {
            const response = await this.api.json.patch(`/${productId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async deleteProduct(productId) {
        try {
            const response = await this.api.json.delete(`/${productId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateProductStatus(productId, status) {
        try {
            const response = await this.api.json.patch(`/${productId}/status`, { status: status });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getStatisticProducts(params = {}) {
        try {
            const response = await this.api.json.get('/statistic', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}
