import createApiClient from '../services/api.service.js';

export default class SettingService {
    constructor(baseURL = '/api/v1/setting') {
        this.api = createApiClient(baseURL);
    }

    async getSettings() {
        try {
            const response = await this.api.json.get(`/`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }


}