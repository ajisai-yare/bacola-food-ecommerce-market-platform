import createApiClient from '../services/api.service.js';

export default class UserService {
    constructor(baseURL = '/api/v1/user') {
        this.api = createApiClient(baseURL);
    }

    async getMe() {
        try {
            const response = await this.api.json.get('/me');
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateMe(data) {
        try {
            const response = await this.api.json.patch('/me', data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async deleteMe() {
        try {
            const response = await this.api.json.delete('/me');
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}
