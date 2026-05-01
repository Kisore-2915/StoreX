import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import './AdminDashboard.css';

const initialForm = {
  name: '',
  description: '',
  price: '',
  stock: '',
  categoryId: '',
  imageUrl: '',
};

const AdminDashboard = () => {
  const [businessData, setBusinessData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reportType, setReportType] = useState('overall');
  const currentDate = new Date();
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());
  const [date, setDate] = useState(currentDate.toISOString().split('T')[0]);
  const [formData, setFormData] = useState(initialForm);
  const [deleteProductId, setDeleteProductId] = useState('');

  const fetchBusinessData = useCallback(async () => {
    try {
      setLoading(true);
      let data;

      if (reportType === 'monthly') {
        data = await adminService.getMonthlyBusiness(Number(month), Number(year));
      } else if (reportType === 'yearly') {
        data = await adminService.getYearlyBusiness(Number(year));
      } else if (reportType === 'daily') {
        data = await adminService.getDailyBusiness(date);
      } else {
        data = await adminService.getOverallBusiness();
      }

      setBusinessData(data);
      setError('');
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to load admin dashboard data';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [date, month, reportType, year]);

  useEffect(() => {
    fetchBusinessData();
  }, [fetchBusinessData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await adminService.addProduct({
        name: formData.name,
        description: formData.description,
        price: formData.price,
        stock: Number(formData.stock),
        categoryId: Number(formData.categoryId),
        imageUrl: formData.imageUrl,
      });
      setSuccess('Product added successfully');
      setFormData(initialForm);
      fetchBusinessData();
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.response?.data ||
        'Failed to add product';
      setError(String(message));
    }
  };

  const handleDeleteProduct = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await adminService.deleteProduct(deleteProductId);
      setSuccess('Product deleted successfully');
      setDeleteProductId('');
      fetchBusinessData();
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.response?.data ||
        'Failed to delete product';
      setError(String(message));
    }
  };

  return (
    <div className="admin-dashboard-container">
      <h2>Admin Dashboard</h2>

      {error && <div className="admin-message error">{error}</div>}
      {success && <div className="admin-message success">{success}</div>}

      <section className="admin-section">
        <h3>Business Reports</h3>
        <div className="report-controls">
          <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="overall">Overall</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
            <option value="daily">Daily</option>
          </select>

          {reportType === 'monthly' && (
            <input
              type="number"
              min="1"
              max="12"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              placeholder="Month"
            />
          )}

          {(reportType === 'monthly' || reportType === 'yearly') && (
            <input
              type="number"
              min="2000"
              max="2100"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Year"
            />
          )}

          {reportType === 'daily' && (
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          )}

          <button type="button" onClick={fetchBusinessData}>
            Load Report
          </button>
        </div>

        {loading ? (
          <p>Loading report...</p>
        ) : (
          <div className="business-grid">
            <div className="business-card">
              <p className="business-label">Total Revenue</p>
              <p className="business-value">₹{businessData?.totalRevenue ?? 0}</p>
            </div>
            <div className="business-card">
              <p className="business-label">Category Sales</p>
              {businessData?.categorySales &&
              Object.keys(businessData.categorySales).length > 0 ? (
                <ul className="category-sales-list">
                  {Object.entries(businessData.categorySales).map(([category, qty]) => (
                    <li key={category}>
                      <span>{category}</span>
                      <strong>{qty}</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No sales data available</p>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="admin-section">
        <h3>Add Product</h3>
        <form className="admin-form" onSubmit={handleAddProduct}>
          <input
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Product name"
            required
          />
          <input
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Description"
            required
          />
          <input
            name="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={handleInputChange}
            placeholder="Price"
            required
          />
          <input
            name="stock"
            type="number"
            value={formData.stock}
            onChange={handleInputChange}
            placeholder="Stock"
            required
          />
          <input
            name="categoryId"
            type="number"
            value={formData.categoryId}
            onChange={handleInputChange}
            placeholder="Category ID"
            required
          />
          <input
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleInputChange}
            placeholder="Image URL"
            required
          />
          <button type="submit">Add Product</button>
        </form>
      </section>

      <section className="admin-section">
        <h3>Delete Product</h3>
        <form className="admin-inline-form" onSubmit={handleDeleteProduct}>
          <input
            type="number"
            value={deleteProductId}
            onChange={(e) => setDeleteProductId(e.target.value)}
            placeholder="Product ID"
            required
          />
          <button type="submit" className="danger-button">
            Delete
          </button>
        </form>
      </section>
    </div>
  );
};

export default AdminDashboard;

