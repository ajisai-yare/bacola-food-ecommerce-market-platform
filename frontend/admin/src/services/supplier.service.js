import createApiClient from '../services/api.service.js';

export default class SupplierService {
    constructor(baseURL = '/api/v1/supplier') {
        this.api = createApiClient(baseURL);
    }

    async getAllSuppliers(params = {}) {
        try {
            const response = await this.api.json.get('/', { params });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getSupplierById(supplierId) {
        try {
            const response = await this.api.json.get(`/${supplierId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async createSupplier(data) {
        try {
            const response = await this.api.json.post('/', data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async updateSupplier(supplierId, data) {
        try {
            const response = await this.api.json.patch(`/${supplierId}`, data);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async deleteSupplier(supplierId) {
        try {
            const response = await this.api.json.delete(`/${supplierId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async approveSupplier(supplierId) {
        try {
            const response = await this.api.json.patch(`/${supplierId}/approve`);
            return response.data;
        }
        catch (err) {
            return err.response.data;
        }
    }

    async importSuppliers(formData) {
        return (await this.api.formData.post("/import", formData)).data;
    }

    async activeSuppliers(supplierId) {
        try {
            const response = await this.api.json.patch(`/active/${supplierId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    };
};
