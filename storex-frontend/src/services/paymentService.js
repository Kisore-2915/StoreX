import api from './api';

export const paymentService = {
  createPaymentOrder: async (totalAmount, cartItems) => {
    const response = await api.post('/api/payment/create', {
      totalAmount,
      cartItems,
    });
    return response.data;
  },

  verifyPayment: async (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
    const response = await api.post('/api/payment/verify', {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });
    return response.data;
  },
};

