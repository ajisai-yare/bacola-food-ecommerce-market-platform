import createApiClient from '../services/api.service.js';

export default class CartItemService {
    constructor(baseURL = '/api/v1/cartitem') {
        this.api = createApiClient(baseURL);
    }
    async addItemToMyCart(cartId, productId, quantity) {
        try {
            const response = await this.api.json.post('/me', {
                cart_id: cartId,
                product_id: productId,
                quantity: quantity,
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
    async getAllMyCartItems(cartId) {
        try {
            const response = await this.api.json.get('/me', {
                params: {
                    cart_id: cartId,
                },
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async getMyCartItemsToCheckout(cartId, params = {}) {
        try {
            const response = await this.api.json.get('/me/checkout', {
                params: {
                    cart_id: cartId,
                    ...params,
                },
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
    async removeItemFromMyCart(cartItemId) {
        try {
            const response = await this.api.json.delete(`/me/item/${cartItemId}`);
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }

    async clearMyCart(cartId) {
        try {
            const response = await this.api.json.delete(`/me`, {
                params: {
                    cartId: cartId,
                },
            });
            return response.data;
        } catch (err) {
            return err.response.data;
        }
    }
}