import createApiClient from '../services/api.service.js';

export default class CartService {
    constructor(baseURL = '/api/v1/cart') {
        this.api = createApiClient(baseURL);
    }

    async ensureCartExists() {
        try {
            const response = await this.api.json.post('/ensure');
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}