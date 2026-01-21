import React, { useState } from 'react';
import './PropertyForm.css';

const PropertyForm = ({ onAnalyze, loading }) => {
  const [formData, setFormData] = useState({
    location: '',
    size: '',
    price: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.size || parseFloat(formData.size) <= 0) {
      newErrors.size = 'Size must be greater than 0';
    }

    if (!formData.price || parseFloat(formData.price) < 0) {
      newErrors.price = 'Price must be 0 or greater';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    onAnalyze({
      location: formData.location.trim(),
      size: parseFloat(formData.size),
      price: parseFloat(formData.price)
    });
  };

  return (
    <div className="property-form-container">
      <form onSubmit={handleSubmit} className="property-form">
        <div className="form-group">
          <label htmlFor="location">Location</label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g., New York, NY"
            className={errors.location ? 'error' : ''}
          />
          {errors.location && <span className="error-text">{errors.location}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="size">Size (sq ft)</label>
          <input
            type="number"
            id="size"
            name="size"
            value={formData.size}
            onChange={handleChange}
            placeholder="e.g., 1500"
            min="1"
            step="0.01"
            className={errors.size ? 'error' : ''}
          />
          {errors.size && <span className="error-text">{errors.size}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="price">Listed Price ($)</label>
          <input
            type="number"
            id="price"
            name="price"
            value={formData.price}
            onChange={handleChange}
            placeholder="e.g., 350000"
            min="0"
            step="0.01"
            className={errors.price ? 'error' : ''}
          />
          {errors.price && <span className="error-text">{errors.price}</span>}
        </div>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze Property'}
        </button>
      </form>
    </div>
  );
};

export default PropertyForm;

