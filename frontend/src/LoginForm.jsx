import { useState } from 'react';
import axios from 'axios';

const initialValues = { email: '', password: '' };

const validate = (values) => {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!values.email.trim()) {
    errors.email = 'Email is required';
  } else if (!emailRegex.test(values.email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!values.password) {
    errors.password = 'Password is required';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return errors;
};

function LoginForm({ onLogin }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    setSubmitted(false);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050';
      const loginUrl = `${API_BASE_URL}/api/login`;
      console.log('📤 Sending login request to:', loginUrl);
      console.log('📋 Payload:', values);
      console.log(loginUrl)
      const response = await axios.post(loginUrl, values);
      console.log('✅ Login successful, received response:', response.data);

      const { token, user } = response.data;

      localStorage.setItem('token', token);
      setSubmitted(true);

      if (typeof onLogin === 'function') {
        onLogin(user);
      }
    } catch (error) {
      const apiMessage = error.response?.data?.message || 'Unable to reach the server right now.';
      setErrors({ api: apiMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-card">
      <div className="login-header">
        <p className="login-kicker">Welcome back</p>
        <h1>Sign in to your workspace</h1>
        <p className="login-copy">Access your leads, activity, and pipeline in one place.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            placeholder="you@company.com"
            className={errors.email ? 'invalid' : ''}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>

        <div className="field-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className={errors.password ? 'invalid' : ''}
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password && <p className="error-text">{errors.password}</p>}
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        {errors.api && <p className="error-text">{errors.api}</p>}
        {submitted && <p className="success-text">Login successful. Your session is ready.</p>}
      </form>
    </div>
  );
}

export default LoginForm;
