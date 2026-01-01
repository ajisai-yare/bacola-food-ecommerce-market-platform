import createApiClient from '../services/api.service.js';

export default class ImageService {
    constructor(baseURL = '/api/v1/image') {
        this.api = createApiClient(baseURL);
    }

    async getAllImages(params = {}) {
        try {
            const response = await this.api.json.get('/', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getImageById(imageId) {
        try {
            const response = await this.api.json.get(`/${imageId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getImageByUserId(userId) {
        try {
            const response = await this.api.json.get(`/user/${userId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async createImage(data) {
        try {
            const response = await this.api.json.post('/', data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateImage(imageId, data) {
        try {
            const response = await this.api.json.patch(`/${imageId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async deleteImage(imageId) {
        try {
            const response = await this.api.json.delete(`/${imageId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async uploadRefundImages(formData, orderId) {
        try {
            const response = await this.api.formData.post(`/refund/${orderId}`, formData);
            return response.data;
        } catch (err) {
            return err.response.data;
        }

    }

    async uploadAvatar(formData) {
        try {
            const response = await this.api.formData.post(`/me/avatar`, formData);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}
