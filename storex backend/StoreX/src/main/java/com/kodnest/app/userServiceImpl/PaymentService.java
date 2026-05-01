package com.kodnest.app.userServiceImpl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.kodnest.app.entities.Cart_items;
import com.kodnest.app.entities.Order;
import com.kodnest.app.entities.OrderItem;
import com.kodnest.app.entities.OrderStatus;
import com.kodnest.app.userServices.PaymentServiceContract;
import com.kodnest.app.userrepositories.CartRepository;
import com.kodnest.app.userrepositories.OrderItemRepository;
import com.kodnest.app.userrepositories.OrderRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;

import jakarta.transaction.Transactional;

@Service
public class PaymentService implements PaymentServiceContract{

	 private final OrderRepository orderRepository;
	 private final OrderItemRepository orderItemRepository;
	 private final CartRepository cartRepository;
	 
	 @Value("${razorpay.key_id}")
	    private String razorpayKeyId;

	 @Value("${razorpay.key_secret}")
	 private String razorpayKeySecret;
	
	public PaymentService(OrderRepository orderRepository, OrderItemRepository orderItemRepository,
			CartRepository cartRepository) {
		super();
		this.orderRepository = orderRepository;
		this.orderItemRepository = orderItemRepository;
		this.cartRepository = cartRepository;
	}

	@Transactional
	public String createOrder(Integer userId, BigDecimal totalAmount, List<OrderItem> cartItems) throws RazorpayException {
		// Create Razorpay client
        RazorpayClient razorpayClient =
                new RazorpayClient(razorpayKeyId, razorpayKeySecret);

        // Prepare Razorpay order request
        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount",totalAmount.multiply(BigDecimal.valueOf(100)).intValue());// amount in paise
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "txn_" + System.currentTimeMillis());

        // Create Razorpay order
        com.razorpay.Order razorpayOrder =
                razorpayClient.orders.create(orderRequest);

        // Save order in database
        Order order = new Order();
        order.setOrderId(razorpayOrder.get("id"));
        order.setUserId(userId);
        order.setTotalAmount(totalAmount);
        order.setStatus(OrderStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());

        orderRepository.save(order);

        return razorpayOrder.get("id");
    }

	@Transactional
	public boolean verifyPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature,int userId) {
		try {
            // Prepare attributes for signature verification
            JSONObject attributes = new JSONObject();
            attributes.put("razorpay_order_id", razorpayOrderId);
            attributes.put("razorpay_payment_id", razorpayPaymentId);
            attributes.put("razorpay_signature", razorpaySignature);

            // Verify Razorpay signature
            boolean isSignatureValid =
                    Utils.verifyPaymentSignature(attributes, razorpayKeySecret);

            if (isSignatureValid) {

                // Update order status
                Order order = orderRepository.findById(razorpayOrderId)
                        .orElseThrow(() ->
                                new RuntimeException("Order not found"));
                
                order.setStatus(OrderStatus.SUCCESS);
                order.setUpdatedAt(LocalDateTime.now());
                orderRepository.save(order);

                // Fetch cart items
                List<Cart_items> cartItems =
                        cartRepository.findCartItemsWithProductDetails(userId);

                // Save order items
                for (Cart_items cartItem : cartItems) {
                    OrderItem orderItem = new OrderItem();
                    orderItem.setOrder(order);
                    orderItem.setProductId(cartItem.getProduct().getProductId());
                    orderItem.setQuantity(cartItem.getQuantity());
                    orderItem.setPricePerUnit(cartItem.getProduct().getPrice());
                    orderItem.setTotalPrice(
                            cartItem.getProduct()
                                    .getPrice()
                                    .multiply(BigDecimal.valueOf(cartItem.getQuantity()))
                    );
                    orderItemRepository.save(orderItem);
                }

                // Clear user's cart
                cartRepository.deleteAllCartItemsByUserId(userId);

                return true;
            }

            return false;

        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
	}
}
