import createApiClient from '../services/api.service.js';

export default class AuthService {
    constructor(baseURL = '/api/v1/auth') {
        this.api = createApiClient(baseURL);
    }

    async signUp(data) {
        try {
            const response = await this.api.json.post('/signup/user', data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async login(data) {
        try {
            const response = await this.api.json.post('/login/user', data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async logout() {
        try {
            const response = await this.api.json.post('/logout');
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async verifyAccount(token) {
        try {
            const response = await this.api.json.get(`/activate/${token}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}