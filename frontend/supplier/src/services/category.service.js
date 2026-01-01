import createApiClient from '../services/api.service.js';

export default class CategoryService {
    constructor(baseURL = '/api/v1/category') {
        this.api = createApiClient(baseURL);
    }

    async getAllCategories(params = {}) {
        try {
            const response = await this.api.json.get('/', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getCategoryById(categoryId) {
        try {
            const response = await this.api.json.get(`/${categoryId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getCategoriesGrouped(params = {}) {
        try {
            const response = await this.api.json.get('/group', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}
