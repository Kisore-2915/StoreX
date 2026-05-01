package com.kodnest.app.userServices;

import java.math.BigDecimal;
import java.util.List;

import com.kodnest.app.entities.Cart_items;
import com.kodnest.app.entities.OrderItem;
import com.razorpay.RazorpayException;

public interface PaymentServiceContract {
	public String createOrder(Integer userId,BigDecimal totalAmount,List<OrderItem> cartItems) throws RazorpayException;
	public boolean verifyPayment(String razorpayOrderId,String razorpayPaymentId,String razorpaySignature,int userId);
}
