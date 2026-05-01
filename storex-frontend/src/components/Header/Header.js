import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cartService } from '../../services/cartService';
import './Header.css';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = useCallback(async () => {
    if (!user?.username) return;
    try {
      const count = await cartService.getCartItemCount(user.username);
      setCartCount(count);
    } catch (error) {
      console.error('Failed to fetch cart count:', error);
    }
  }, [user?.username]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'CUSTOMER') {
      fetchCartCount();
    } else {
      setCartCount(0);
    }
  }, [isAuthenticated, user?.role, fetchCartCount]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <h1>StoreX</h1>
        </Link>
        <nav className="nav">
          {isAuthenticated ? (
            <>
              {user?.role === 'ADMIN' ? (
                <Link to="/admin" className="nav-link">
                  Admin Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/products" className="nav-link">
                    Products
                  </Link>
                  <Link to="/cart" className="nav-link cart-link">
                    Cart
                    {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                  </Link>
                  <Link to="/orders" className="nav-link">
                    Orders
                  </Link>
                </>
              )}
              <div className="user-info">
                <span className="username">Welcome, {user?.username}</span>
                <button onClick={handleLogout} className="logout-button">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="nav-link">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;

