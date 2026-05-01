import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { cartService } from '../../services/cartService';
import { useNavigate } from 'react-router-dom';
import './Cart.css';

const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    try {
      setLoading(true);
      const data = await cartService.getCartItems();
      // Backend returns: { username, role, cart: { products: [...], overall_total_price } }
      const products = data.cart?.products || [];
      // Map backend structure to frontend structure
      const mappedItems = products.map((item) => ({
        productId: item.product_id,
        name: item.name,
        description: item.description,
        price: item.price_per_unit,
        quantity: item.quantity,
        totalPrice: item.total_price,
        images: item.image_url ? [item.image_url] : [],
      }));
      setCartItems(mappedItems);
      setError('');
    } catch (err) {
      setError('Failed to load cart items');
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdating({ ...updating, [productId]: true });
    try {
      await cartService.updateCartItem(user.username, productId, newQuantity);
      await fetchCartItems();
    } catch (err) {
      alert('Failed to update cart item');
      console.error('Error updating cart:', err);
    } finally {
      setUpdating({ ...updating, [productId]: false });
    }
  };

  const handleRemoveItem = async (productId) => {
    if (!window.confirm('Remove this item from cart?')) return;

    try {
      await cartService.deleteCartItem(productId);
      await fetchCartItems();
    } catch (err) {
      alert('Failed to remove item');
      console.error('Error removing item:', err);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + (item.totalPrice || item.price * item.quantity);
    }, 0);
  };

  const handleCheckout = () => {
    navigate('/payment', { state: { cartItems, total: calculateTotal() } });
  };

  if (loading) {
    return (
      <div className="cart-container">
        <div className="loading">Loading cart...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cart-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h2>Your Cart</h2>
      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is empty</p>
          <button onClick={() => navigate('/products')} className="shop-button">
            Continue Shopping
          </button>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map((item) => (
              <div key={item.productId} className="cart-item">
                <div className="item-image">
                  {item.images && item.images.length > 0 ? (
                    <img src={item.images[0]} alt={item.name} />
                  ) : (
                    <div className="image-placeholder">No Image</div>
                  )}
                </div>
                <div className="item-details">
                  <h3>{item.name}</h3>
                  <p className="item-price">₹{item.price}</p>
                </div>
                <div className="item-quantity">
                  <button
                    onClick={() =>
                      handleUpdateQuantity(item.productId, item.quantity - 1)
                    }
                    disabled={updating[item.productId] || item.quantity <= 1}
                    className="quantity-button"
                  >
                    -
                  </button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button
                    onClick={() =>
                      handleUpdateQuantity(item.productId, item.quantity + 1)
                    }
                    disabled={updating[item.productId]}
                    className="quantity-button"
                  >
                    +
                  </button>
                </div>
                <div className="item-total">
                  <p>₹{(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <button
                  onClick={() => handleRemoveItem(item.productId)}
                  className="remove-button"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="cart-summary">
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>₹{calculateTotal().toFixed(2)}</span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>₹{calculateTotal().toFixed(2)}</span>
            </div>
            <button onClick={handleCheckout} className="checkout-button">
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;

