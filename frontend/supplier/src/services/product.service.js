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

    async getProductById(productId, params = {}) {
        try {
            const response = await this.api.json.get(`/${productId}`, { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getHomepageProducts(params = {}) {
        try {
            const response = await this.api.json.get('/homepage', { params });
            return response.data;
        }
        catch (err) {
            return err.response.data;
        }
    }

    async getProductsByGroup(group, params = {}) {
        try {
            const response = await this.api.json.get(`/category/group-value`, {
                params: {
                    ...params,
                    group_value: group,
                },
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async searchProducts(keyword, params = {}) {
        try {
            const response = await this.api.json.get('/search', {
                params: {
                    ...params,
                    keyword: keyword,
                },
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getProductsByCategory(categoryValue, params = {}) {
        try {
            const response = await this.api.json.get(`/category/value`, {
                params: {
                    ...params,
                    category_value: categoryValue,
                },
            });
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
}