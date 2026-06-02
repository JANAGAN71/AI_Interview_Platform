import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';

const AuthPage = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [validationErrors, setValidationErrors] = useState({});

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setValidationErrors({});
    setShowSuccess(false);
    setFormData({ name: '', email: '', password: '', confirmPassword: '' });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear validation error when user types
    if (validationErrors[e.target.name]) {
      setValidationErrors({ ...validationErrors, [e.target.name]: '' });
    }
  };

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!isLogin && !formData.name.trim()) {
      errors.name = 'Full Name is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Invalid email format';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (!isLogin) {
      if (!formData.confirmPassword) {
        errors.confirmPassword = 'Confirm Password is required';
      } else if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      const endpoint = isLogin
        ? 'http://localhost:3000/api/auth/login'
        : 'http://localhost:3000/api/auth/register';

      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : { name: formData.name, email: formData.email, password: formData.password };

      const response = await axios.post(endpoint, payload);

      const { token, ...user } = response.data;

      // Save to localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setShowSuccess(true);

      // Wait for brief animation before redirecting
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);

    } catch (err) {
      setError(
        err.response && err.response.data.message
          ? err.response.data.message
          : 'An error occurred. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-pattern flex items-center justify-center p-4">
      <div className="w-full max-w-[420px] bg-white rounded-2xl shadow-md p-10 transform transition-all duration-300">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-[#0F6E56] font-semibold text-2xl tracking-tight">CruiseInterview</h1>
          <p className="text-gray-500 text-sm mt-1">Practice interviews powered by AI</p>
        </div>

        {/* Global Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-6 animate-pulse">
            {error}
          </div>
        )}

        {/* Success Toast / Animation */}
        {showSuccess ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4 animate-in fade-in duration-300">
            <CheckCircle2 className="w-16 h-16 text-[#0F6E56]" />
            <p className="text-gray-700 font-medium text-lg">
              {isLogin ? 'Welcome back!' : 'Account created successfully!'}
            </p>
            <p className="text-gray-500 text-sm">Redirecting to dashboard...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-300">

            {/* Register: Full Name */}
            {!isLogin && (
              <div className="space-y-1 relative">
                <label className="text-sm font-medium text-gray-700 block">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={`w-full border ${validationErrors.name ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-[#0F6E56]'} rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200`}
                />
                {validationErrors.name && (
                  <p className="text-red-500 text-xs absolute -bottom-4 left-1">{validationErrors.name}</p>
                )}
              </div>
            )}

            {/* Email */}
            <div className="space-y-1 relative">
              <label className="text-sm font-medium text-gray-700 block">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={`w-full border ${validationErrors.email ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-[#0F6E56]'} rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200`}
              />
              {validationErrors.email && (
                <p className="text-red-500 text-xs absolute -bottom-4 left-1">{validationErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1 relative">
              <label className="text-sm font-medium text-gray-700 block">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`w-full border ${validationErrors.password ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-[#0F6E56]'} rounded-lg pl-4 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {validationErrors.password && (
                <p className="text-red-500 text-xs absolute -bottom-4 left-1">{validationErrors.password}</p>
              )}
            </div>

            {/* Register: Confirm Password */}
            {!isLogin && (
              <div className="space-y-1 relative">
                <label className="text-sm font-medium text-gray-700 block">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={`w-full border ${validationErrors.confirmPassword ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-[#0F6E56]'} rounded-lg pl-4 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200`}
                  />
                </div>
                {validationErrors.confirmPassword && (
                  <p className="text-red-500 text-xs absolute -bottom-4 left-1">{validationErrors.confirmPassword}</p>
                )}
              </div>
            )}

            {/* Spacer for absolute error messages */}
            <div className="h-2"></div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0F6E56] text-white rounded-lg py-3 font-medium hover:bg-[#085041] transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin w-5 h-5" />
                  <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <span>{isLogin ? 'Sign In' : 'Sign Up'}</span>
              )}
            </button>
          </form>
        )}

        {/* Toggle Mode */}
        {!showSuccess && (
          <div className="mt-6 text-center">
            <button
              onClick={toggleMode}
              className="text-sm text-gray-500 hover:text-gray-700 transition"
            >
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <span className="text-[#0F6E56] font-medium hover:underline">
                {isLogin ? "Sign up" : "Sign in"}
              </span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default AuthPage;
