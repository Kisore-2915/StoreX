import api from './api';

export const adminService = {
  getOverallBusiness: async () => {
    const response = await api.get('/admin/business/overall');
    return response.data;
  },

  getMonthlyBusiness: async (month, year) => {
    const response = await api.get('/admin/business/monthly', {
      params: { month, year },
    });
    return response.data;
  },

  getYearlyBusiness: async (year) => {
    const response = await api.get('/admin/business/yearly', {
      params: { year },
    });
    return response.data;
  },

  getDailyBusiness: async (date) => {
    const response = await api.get('/admin/business/daily', {
      params: { date },
    });
    return response.data;
  },

  addProduct: async (productData) => {
    const payload = {
      ...productData,
      price: String(productData.price),
    };
    const response = await api.post('/admin/products/add', payload);
    return response.data;
  },

  deleteProduct: async (productId) => {
    const response = await api.delete('/admin/products/delete', {
      data: { productId: Number(productId) },
    });
    return response.data;
  },
};

