import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { paymentService } from '../../services/paymentService';
import { useAuth } from '../../context/AuthContext';
import './Payment.css';

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state) {
      setCartItems(location.state.cartItems || []);
      setTotalAmount(location.state.total || 0);
    } else {
      navigate('/cart');
    }
  }, [location, navigate]);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!window.Razorpay) {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Failed to load payment gateway');
        return;
      }
    }

    setLoading(true);
    setError('');

    try {
      // Prepare cart items for backend
      const itemsForBackend = cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      }));

      // Create payment order
      const razorpayOrderId = await paymentService.createPaymentOrder(
        totalAmount,
        itemsForBackend
      );

      const options = {
        key: "rzp_test_RyB0c4JGLxAgRv",
        amount: totalAmount * 100, // Convert to paise
        currency: 'INR',
        name: 'StoreX',
        description: 'Order Payment',
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            const verifyResult = await paymentService.verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            );

            if (verifyResult === 'Payment verified successfully') {
              alert('Payment successful!');
              navigate('/orders');
            } else {
              alert('Payment verification failed');
            }
          } catch (err) {
            console.error('Payment verification error:', err);
            alert('Payment verification failed');
          }
        },
        prefill: {
          name: user?.username || '',
          email: user?.email || '',
        },
        theme: {
          color: '#667eea',
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
      setLoading(false);
    } catch (err) {
      setError('Failed to initiate payment');
      console.error('Payment error:', err);
      setLoading(false);
    }
  };

  return (
    <div className="payment-container">
      <div className="payment-card">
        <h2>Payment</h2>
        {error && <div className="error-message">{error}</div>}
        
        <div className="order-summary">
          <h3>Order Summary</h3>
          <div className="summary-items">
            {cartItems.map((item, index) => (
              <div key={index} className="summary-item">
                <span>{item.name}</span>
                <span>₹{item.price} x {item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="summary-total">
            <span>Total Amount:</span>
            <span>₹{totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <div className="payment-actions">
          <button
            onClick={() => navigate('/cart')}
            className="back-button"
          >
            Back to Cart
          </button>
          <button
            onClick={handlePayment}
            disabled={loading}
            className="pay-button"
          >
            {loading ? 'Processing...' : `Pay ₹${totalAmount.toFixed(2)}`}
          </button>
        </div>

        <div className="payment-note">
          <p>Note: You'll be redirected to Razorpay for secure payment</p>
        </div>
      </div>
    </div>
  );
};

export default Payment;

