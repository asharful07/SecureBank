
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLock, FiMail, FiShield, FiEye, FiEyeOff } from 'react-icons/fi';
import api from '../services/api';
import '../App.css';

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      });

      const user = response.data;

      localStorage.setItem('securebank_token', user.token);
      localStorage.setItem(
        'securebank_user',
        JSON.stringify({
          customerId: user.customerId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        })
      );

      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to sign in. Please check your credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="sb-auth-page">
      <section className="sb-auth-form-side">
        <div className="sb-auth-form">

          <div className="sb-brand">
            <span className="sb-brand-icon">
              <FiShield />
            </span>
            <span>Secure<span className="sb-brand-highlight">Bank</span></span>
          </div>

          <div className="sb-auth-heading">
            <h2>Welcome To Secure Bank</h2>
            <p>Sign in to access your SecureBank account.</p>
          </div>

          {error && (
            <div className="sb-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="sb-form-group">
              <label className="sb-form-label">Email address</label>

              <div className="sb-input-wrapper">
                <FiMail className="sb-input-icon" />
                <input
                  className="sb-input"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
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
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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
              className="sb-primary-btn"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In to SecureBank'}
            </button>
          </form>

          <div className="sb-auth-switch">
            Don't have an account? <Link to="/register">Create account</Link>
          </div>

          <div className="sb-auth-security">
            <FiShield />
            <span>Your demo account credentials are protected.</span>
          </div>

          <div className="sb-auth-copyright">
            © 2026 SecureBank · Educational Banking Application
          </div>

        </div>
      </section>
    </main>
  );
}
