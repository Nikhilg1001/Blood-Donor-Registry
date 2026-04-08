import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE from '../utils/api';
import './Auth.css';

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '', email: '', password: '', confirm_password: '',
    phone: '', blood_group: '', age: '', gender: '', address: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    if (!formData.blood_group) {
      setError('Please select a blood group.');
      setLoading(false);
      return;
    }

    try {
      const { confirm_password: _confirm_password, ...submitData } = formData;
      await axios.post(`${API_BASE}/auth/register`, submitData);
      setSuccess('✅ Registration successful! Please wait for admin approval.');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-brand">🩸 BloodLink</div>
          <h2>Join Our Registry</h2>
          <p>Register as a blood donor and become a hero in someone's life.</p>
          <div className="auth-illustration">🩸💪❤️</div>
          <div className="auth-steps">
            <div className="auth-step">✅ Fill your details</div>
            <div className="auth-step">⏳ Wait for admin approval</div>
            <div className="auth-step">🩸 Start donating!</div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-box auth-box-wide">
          <div className="auth-header">
            <h2>Create Account</h2>
            <p>Fill in your details to register</p>
          </div>

          {error   && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text" name="full_name"
                  placeholder="Enter full name"
                  value={formData.full_name}
                  onChange={handleChange} required
                />
              </div>
              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email" name="email"
                  placeholder="Enter email"
                  value={formData.email}
                  onChange={handleChange} required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password" name="password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange} required
                />
              </div>
              <div className="form-group">
                <label>Confirm Password *</label>
                <input
                  type="password" name="confirm_password"
                  placeholder="Confirm password"
                  value={formData.confirm_password}
                  onChange={handleChange} required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text" name="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Blood Group *</label>
                <select name="blood_group" value={formData.blood_group} onChange={handleChange} required>
                  <option value="">Select Blood Group</option>
                  {bloodGroups.map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number" name="age"
                  placeholder="Enter age"
                  value={formData.age}
                  onChange={handleChange}
                  min="18" max="65"
                />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange}>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                placeholder="Enter your address"
                value={formData.address}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? '⏳ Registering...' : '📝 Create Account'}
            </button>
          </form>

          <div className="auth-footer">
            <p>Already have an account?{' '}
              <span className="auth-link" onClick={() => navigate('/login')}>
                Login here
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
