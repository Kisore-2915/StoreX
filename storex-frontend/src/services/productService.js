import api from './api';

export const productService = {
  getProducts: async (category = null) => {
    const params = category ? { category } : {};
    const response = await api.get('/api/products', { params });
    return response.data;
  },
};

