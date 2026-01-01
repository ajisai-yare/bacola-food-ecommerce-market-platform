import createApiClient from '../services/api.service.js';

export default class ProductService {
    constructor(baseURL = '/api/v1/price') {
        this.api = createApiClient(baseURL);
    }

    async getAllPrices(params = {}) {
        try {
            const response = await this.api.json.get('/', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getPriceById(priceId) {
        try {
            const response = await this.api.json.get(`/${priceId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getPriceByProductId(productId) {
        try {
            const response = await this.api.json.get(`/product/${productId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async createPrice(data) {
        try {
            const response = await this.api.json.post('/', data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updatePrice(priceId, data) {
        try {
            const response = await this.api.json.patch(`/${priceId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async deletePrice(priceId) {
        try {
            const response = await this.api.json.delete(`/${priceId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    // async importUsers(formData) {
    //     return (await this.api.formData.post("/import", formData)).data;
    // }

    // async getUsersByFilter(role = 'user', status = 'active') {
    //     try {
    //         const response = await this.api.json.get('/filter', {
    //             params: { role, status }
    //         });
    //         return response.data;
    //     } catch (err) {
    //         return err.response.data;
    //     }
    // }
}
