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

    async getImagesByProductId(productId) {
        try {
            const response = await this.api.json.get(`/product/${productId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getRefundImages(refundId) {
        try {
            const response = await this.api.json.get(`/refund/${refundId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async uploadProductImages(productId, data) {
        try {
            const response = await this.api.formData.post(`/product/${productId}`, data);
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

}
