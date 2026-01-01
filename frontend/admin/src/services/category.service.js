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

    async createCategory(data) {
        try {
            const response = await this.api.json.post('/', data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateCategory(categoryId, data) {
        try {
            const response = await this.api.json.patch(`/${categoryId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async deleteCategory(categoryId) {
        try {
            const response = await this.api.json.delete(`/${categoryId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async importCategories(formData) {
        return (await this.api.formData.post("/import", formData)).data;
    }
};
