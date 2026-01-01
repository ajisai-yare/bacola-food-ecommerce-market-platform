import createApiClient from '../services/api.service.js';

export default class InventoryService {
    constructor(baseURL = '/api/v1/inventory') {
        this.api = createApiClient(baseURL);
    }

    async getInventoryByProductId(productId, params = {}) {
        try {
            const response = await this.api.json.get(`/product/${productId}`, { params });
            return response.data;
        } catch (error) {
            return error.response.data;
        }
    }

    async updateInventory(productId, inventoryData) {
        try {
            const response = await this.api.json.patch(`/product/${productId}`, inventoryData);
            return response.data;
        } catch (error) {
            return error.response.data;
        }
    }
}