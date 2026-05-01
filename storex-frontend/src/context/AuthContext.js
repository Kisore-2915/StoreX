import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { productService } from '../services/productService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('storex_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      if (user?.role === 'ADMIN') {
        // Admin users cannot access /api/* based on backend role filter.
        setLoading(false);
        return;
      }

      // Try to get products for customer auth validation.
      const data = await productService.getProducts();
      if (data.user && data.user.name) {
        const loggedInUser = {
          username: data.user.name,
          role: data.user.role,
        };
        setUser(loggedInUser);
        localStorage.setItem('storex_user', JSON.stringify(loggedInUser));
      }
    } catch (error) {
      setUser(null);
      localStorage.removeItem('storex_user');
    } finally {
      setLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    // Check if user is logged in by trying to fetch products (which requires auth)
    checkAuth();
  }, [checkAuth]);

  const login = async (username, password) => {
    try {
      const normalizedUsername = username?.trim();
      const data = await authService.login(normalizedUsername, password);
      setUser({
        username: data.username,
        role: data.role,
      });
      localStorage.setItem(
        'storex_user',
        JSON.stringify({
          username: data.username,
          role: data.role,
        })
      );
      return { success: true, data };
    } catch (error) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Login failed';

      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setUser(null);
      localStorage.removeItem('storex_user');
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      setUser(null); // Clear user even if logout fails
      localStorage.removeItem('storex_user');
      return { success: false };
    }
  };

  const register = async (userData) => {
    try {
      const data = await authService.register(userData);
      return { success: true, data };
    } catch (error) {
      console.error('Registration error:', error);
      
      // Handle network/connection errors (already handled by interceptor, but check message)
      if (error.message?.includes('Cannot connect') || error.message?.includes('Connection refused') || error.message?.includes('ERR_CONNECTION_REFUSED')) {
        return {
          success: false,
          error: error.message || 'Cannot connect to server. Please make sure the backend is running on http://localhost:8080',
        };
      }
      
      // Handle HTTP errors
      if (error.response) {
        const errorMessage = error.response.data?.error || error.response.data?.message || 'Registration failed';
        return {
          success: false,
          error: errorMessage,
        };
      }
      
      // Handle other errors (use the message from interceptor if available)
      return {
        success: false,
        error: error.message || 'Registration failed. Please try again.',
      };
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

