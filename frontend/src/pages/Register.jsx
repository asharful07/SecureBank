
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiShield,
  FiEye,
  FiEyeOff
} from 'react-icons/fi';

import api from '../services/api';
import '../App.css';

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setLoading(true);

    try {
      await api.post('/auth/register', {
        ...form,
        email: form.email.trim().toLowerCase(),
      });

      navigate('/login', {
        state: { registered: true },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Please check your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="sb-auth-page">
      <section className="sb-auth-form-side">
        <div className="sb-auth-form sb-register-form">

          <div className="sb-brand">
            <span className="sb-brand-icon">
              <FiShield />
            </span>
            <span>Secure<span className="sb-brand-highlight">Bank</span></span>
          </div>

          <div className="sb-auth-heading">
            <h2>Create your account</h2>
            <p>Join SecureBank and get started today.</p>
          </div>

          {error && (
            <div className="sb-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row gx-3">
              <div className="col-sm-6">
                <div className="sb-form-group">
                  <label className="sb-form-label">First name</label>
                  <div className="sb-input-wrapper">
                    <FiUser className="sb-input-icon" />
                    <input
                      className="sb-input"
                      name="firstName"
                      placeholder="First name"
                      value={form.firstName}
                      onChange={updateField}
                      autoComplete="given-name"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="col-sm-6">
                <div className="sb-form-group">
                  <label className="sb-form-label">Last name</label>
                  <div className="sb-input-wrapper">
                    <FiUser className="sb-input-icon" />
                    <input
                      className="sb-input"
                      name="lastName"
                      placeholder="Last name"
                      value={form.lastName}
                      onChange={updateField}
                      autoComplete="family-name"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="sb-form-group">
              <label className="sb-form-label">Email address</label>
              <div className="sb-input-wrapper">
                <FiMail className="sb-input-icon" />
                <input
                  className="sb-input"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={updateField}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="sb-form-group">
              <label className="sb-form-label">Phone number</label>
              <div className="sb-input-wrapper">
                <FiPhone className="sb-input-icon" />
                <input
                  className="sb-input"
                  type="tel"
                  name="phone"
                  maxLength={10}
                  placeholder="10-digit phone number"
                  value={form.phone}
                  onChange={updateField}
                  autoComplete="tel"
                  required
                />
              </div>
            </div>

            <div className="sb-form-group">
              <label className="sb-form-label">Password</label>
              <div className="sb-input-wrapper">
                <FiLock className="sb-input-icon" />
                <input
                  className="sb-input sb-password-input"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={updateField}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="sb-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="sb-primary-btn"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create SecureBank Account'}
            </button>
          </form>

          <div className="sb-auth-switch">
            Already registered? <Link to="/login">Sign in</Link>
          </div>

          <div className="sb-auth-security">
            <FiShield />
            <span>Your information is securely handled.</span>
          </div>

          <div className="sb-auth-copyright">
            © 2026 SecureBank · Educational Banking Application
          </div>

        </div>
      </section>
    </main>
  );
}
