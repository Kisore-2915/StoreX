import api from './api';

export const cartService = {
  addToCart: async (username, productId, quantity = 1) => {
    const response = await api.post('/api/cart/add', {
      username,
      productId,
      quantity,
    });
    return response.data;
  },

  getCartItems: async () => {
    const response = await api.get('/api/cart/items');
    return response.data;
  },

  updateCartItem: async (username, productId, quantity) => {
    const response = await api.put('/api/cart/update', {
      username,
      productId,
      quantity,
    });
    return response.data;
  },

  deleteCartItem: async (productId) => {
    const response = await api.delete('/api/cart/delete', {
      data: { productId },
    });
    return response.data;
  },

  getCartItemCount: async (username) => {
    const response = await api.get('/api/cart/items/count', {
      params: { username },
    });
    return response.data;
  },
};

