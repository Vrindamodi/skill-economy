import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { authAPI } from '../api';
import { useAuthStore } from '../store';
import { Mail, Lock, Phone, AlertCircle, Loader } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [usePhone, setUsePhone] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!formData.password) {
        setError('Please enter password');
        setLoading(false);
        return;
      }

      if (!usePhone && !formData.email) {
        setError('Please enter email');
        setLoading(false);
        return;
      }

      if (usePhone && !formData.phone) {
        setError('Please enter phone number');
        setLoading(false);
        return;
      }

      const response = await authAPI.login({
        email: usePhone ? undefined : formData.email,
        phone: usePhone ? formData.phone : undefined,
        password: formData.password,
      });

      if (response.data.success) {
        login(response.data.token, response.data.userId, response.data.user);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-purple-50 pt-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md mx-auto px-4 py-12"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-gradient-hero rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">⚡</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-dark-900 mb-2">
            Welcome Back
          </h1>
          <p className="text-dark-600">Login to your SkillFlow account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-medium p-8 space-y-4">
          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg"
            >
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </motion.div>
          )}

          {/* Contact Toggle */}
          <div className="flex gap-4 bg-dark-50 p-2 rounded-lg">
            <button
              type="button"
              onClick={() => setUsePhone(false)}
              className={`flex-1 py-2 rounded transition font-medium ${
                !usePhone
                  ? 'bg-white text-primary-600 shadow-soft'
                  : 'text-dark-600 hover:bg-dark-100'
              }`}
            >
              Email
            </button>
            <button
              type="button"
              onClick={() => setUsePhone(true)}
              className={`flex-1 py-2 rounded transition font-medium ${
                usePhone
                  ? 'bg-white text-primary-600 shadow-soft'
                  : 'text-dark-600 hover:bg-dark-100'
              }`}
            >
              Phone
            </button>
          </div>

          {/* Email or Phone */}
          {!usePhone ? (
            <div>
              <label className="block text-sm font-medium text-dark-900 mb-2">
                Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-dark-900 mb-2">
                Phone Number *
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-400" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className="w-full pl-10 pr-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
                />
              </div>
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-dark-900 mb-2">
              Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-400" />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Your password"
                className="w-full pl-10 pr-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-hero text-white rounded-lg font-semibold hover:shadow-medium transition flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Logging in...</span>
              </>
            ) : (
              <span>Login</span>
            )}
          </button>

          {/* Register Link */}
          <p className="text-center text-dark-600 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-600 font-semibold hover:underline">
              Sign up here
            </Link>
          </p>
        </form>

        {/* Demo Credentials */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200"
        >
          <p className="text-xs text-blue-900 font-semibold mb-2">Demo Credentials:</p>
          <p className="text-xs text-blue-800">Email: demo@example.com</p>
          <p className="text-xs text-blue-800">Password: demo123</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
