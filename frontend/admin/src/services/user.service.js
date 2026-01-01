import createApiClient from '../services/api.service.js';

export default class UserService {
    constructor(baseURL = '/api/v1/user') {
        this.api = createApiClient(baseURL);
    }

    async getAllUser(params = {}) {
        try {
            const response = await this.api.json.get('/', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getUserById(userId) {
        try {
            const response = await this.api.json.get(`/${userId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async createUser(data) {
        try {
            const response = await this.api.json.post('/', data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateUser(userId, data) {
        try {
            const response = await this.api.json.patch(`/${userId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async deleteUser(userId) {
        try {
            const response = await this.api.json.delete(`/${userId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async importUsers(formData) {
        return (await this.api.formData.post("/import", formData)).data;
    }

    async getUsersByFilter(role = 'user', status = 'active') {
        try {
            const response = await this.api.json.get('/filter', {
                params: { role, status }
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getUserStatistics(params = {}) {
        try {
            const response = await this.api.json.get('/statistic', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}
