import React, { useState, useEffect } from 'react';
import { orderService } from '../../services/orderService';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrders();
      // Backend returns: { username, role, products: [...] }
      // Each product has order_id, we need to group by order_id
      const products = data.products || [];
      
      // Group products by order_id
      const ordersMap = {};
      products.forEach((product) => {
        const orderId = product.order_id;
        if (!ordersMap[orderId]) {
          ordersMap[orderId] = {
            orderId: orderId,
            items: [],
            totalAmount: 0,
            status: 'SUCCESSFUL', // Backend only returns successful orders
            orderDate: new Date().toISOString(), // Backend doesn't provide date
          };
        }
        const totalPrice = parseFloat(product.total_price) || 0;
        ordersMap[orderId].items.push({
          productId: product.product_id,
          productName: product.name,
          quantity: product.quantity,
          price: product.price_per_unit,
          totalPrice: totalPrice,
        });
        ordersMap[orderId].totalAmount += totalPrice;
      });
      
      // Convert to array and sort by orderId (most recent first)
      const ordersArray = Object.values(ordersMap).sort((a, b) => 
        b.orderId.localeCompare(a.orderId)
      );
      
      setOrders(ordersArray);
      setError('');
    } catch (err) {
      setError('Failed to load orders');
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="orders-container">
        <div className="loading">Loading orders...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <h2>Your Orders</h2>
      {orders.length === 0 ? (
        <div className="no-orders">
          <p>You haven't placed any orders yet</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.orderId} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Order #{order.orderId}</h3>
                  <p className="order-date">
                    {new Date(order.orderDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="order-status">
                  <span className={`status-badge status-${order.status?.toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>
              </div>
              <div className="order-items">
                <h4>Items:</h4>
                {order.items && order.items.length > 0 ? (
                  <ul>
                    {order.items.map((item, index) => (
                      <li key={index} className="order-item">
                        <span className="item-name">{item.productName || `Product ${item.productId}`}</span>
                        <span className="item-quantity">Qty: {item.quantity}</span>
                        <span className="item-price">₹{item.totalPrice?.toFixed(2) || '0.00'}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No items found</p>
                )}
              </div>
              <div className="order-footer">
                <div className="order-total">
                  <span>Total Amount:</span>
                  <span className="total-amount">₹{order.totalAmount?.toFixed(2) || '0.00'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;

