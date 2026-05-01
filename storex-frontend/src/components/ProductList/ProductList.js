import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { cartService } from '../../services/cartService';
import './ProductList.css';

const ProductList = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [addingToCart, setAddingToCart] = useState({});

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await productService.getProducts(category || null);
      setProducts(data.products || []);
      setError('');
    } catch (err) {
      setError('Failed to load products');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleAddToCart = async (productId) => {
    if (!user) return;

    setAddingToCart({ ...addingToCart, [productId]: true });
    try {
      await cartService.addToCart(user.username, productId, 1);
      alert('Product added to cart!');
    } catch (err) {
      alert('Failed to add product to cart');
      console.error('Error adding to cart:', err);
    } finally {
      setAddingToCart({ ...addingToCart, [productId]: false });
    }
  };

  if (loading) {
    return (
      <div className="product-list-container">
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-list-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="product-list-container">
      <div className="products-header">
        <h2>Products</h2>
        <div className="filter-section">
          <label htmlFor="category">Filter by Category:</label>
          <input
            type="text"
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Enter category name"
            className="category-input"
          />
          {category && (
            <button
              onClick={() => setCategory('')}
              className="clear-filter-button"
            >
              Clear Filter
            </button>
          )}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="no-products">No products found</div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <div key={product.product_id} className="product-card">
              <div className="product-image-container">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="product-image"
                  />
                ) : (
                  <div className="product-image-placeholder">No Image</div>
                )}
              </div>
              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <div className="product-details">
                  <span className="product-price">₹{product.price}</span>
                  <span className="product-stock">
                    {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                  </span>
                </div>
                <button
                  onClick={() => handleAddToCart(product.product_id)}
                  disabled={
                    product.stock === 0 ||
                    addingToCart[product.product_id]
                  }
                  className="add-to-cart-button"
                >
                  {addingToCart[product.product_id]
                    ? 'Adding...'
                    : product.stock > 0
                    ? 'Add to Cart'
                    : 'Out of Stock'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductList;

