import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Home.css';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="home-container">
      <div className="hero-section">
        <h1>Welcome to StoreX</h1>
        <p className="hero-subtitle">Your one-stop shop for all your needs</p>
        {isAuthenticated ? (
          <Link to={user?.role === 'ADMIN' ? '/admin' : '/products'} className="cta-button">
            {user?.role === 'ADMIN' ? 'Open Admin Dashboard' : 'Browse Products'}
          </Link>
        ) : (
          <div className="auth-buttons">
            <Link to="/login" className="cta-button primary">
              Login
            </Link>
            <Link to="/register" className="cta-button secondary">
              Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;

