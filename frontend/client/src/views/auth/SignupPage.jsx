import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

// Icon
import { FaEye } from 'react-icons/fa';
import { FaEyeSlash } from 'react-icons/fa';

// Services
import AuthService from '../../services/auth.service.js';

const SignupPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState({ status: '', message: '' });
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    full_name: '',
    email: '',
    phone: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const beforeSubmit = () => {
    if (
      !formData.username.trim() ||
      !formData.password.trim() ||
      !formData.full_name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim()
    ) {
      return setError('Vui lòng điền đầy đủ thông tin.');
    }
    if (formData.username.length < 6 || formData.username.length > 20) {
      setError('Tên đăng nhập phải từ 6 đến 20 ký tự.');
      return true;
    }
    if (formData.password.length < 6 || formData.password.length > 20) {
      setError('Mật khẩu phải từ 6 đến 20 ký tự.');
      return true;
    }
    if (formData.full_name.length < 2 || formData.full_name.length > 50) {
      setError('Họ và tên phải từ 2 đến 50 ký tự.');
      return true;
    }
    if (
      formData.email.length < 5 ||
      formData.email.length > 50 ||
      !formData.email.includes('@')
    ) {
      setError('Email không hợp lệ.');
      return true;
    }
    if (
      formData.phone.length != 10 ||
      !/^\d{10}$/.test(formData.phone) ||
      !formData.phone.startsWith('0')
    ) {
      setError('Số điện thoại không hợp lệ.');
      return true;
    }
    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (beforeSubmit()) return;
    setLoading({ status: 'loading', message: 'Đang xử lý...' });
    const authService = new AuthService();
    const response = await authService.signUp(formData);
    if (response.status === 'success') {
      setLoading({ status: 'success', message: 'Đăng ký thành công!' });
      toast.success(
        response.message ||
          'Đăng ký thành công! Vui lòng kiểm tra email để xác nhận tài khoản.'
      );
      navigate(`/login`);
    } else {
      setError(response.message || 'Đăng ký thất bại. Vui lòng thử lại.');
      toast.error(response.message || 'Đăng ký thất bại. Vui lòng thử lại.');
      setLoading({
        status: 'error',
        message: response.message || 'Đăng ký thất bại. Vui lòng thử lại.',
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div
        className={`w-full max-w-sm p-8 bg-white rounded-2xl shadow-md ${loading.status === 'loading' ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <h1 className="text-xl font-bold mb-4 text-center uppercase text-gray-600">
          Đăng ký tài khoản
        </h1>

        {error && (
          <div className="mb-4 text-xs text-red-700 bg-red-100 p-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-2">
            <label className="block text-[0.65rem] font-medium text-gray-500 text-left">
              <span>Tên đăng nhập</span>
              <span className="text-red-500 ml-1 mt-1">*</span>
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div className="mb-2">
            <label className="block text-[0.65rem] font-medium text-gray-500 text-left">
              <span>Mật khẩu</span>
              <span className="text-red-500 ml-1 mt-1">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-600 hover:text-gray-800"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          <div className="mb-2">
            <label className="block text-[0.65rem] font-medium text-gray-500 text-left">
              <span>Xác nhận mật khẩu</span>
              <span className="text-red-500 ml-1 mt-1">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-600 hover:text-gray-800"
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="mb-2">
            <label className="block text-[0.65rem] font-medium text-gray-500 text-left">
              <span>Họ và tên</span>
              <span className="text-red-500 ml-1 mt-1">*</span>
            </label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div className="mb-2">
            <label className="block text-[0.65rem] font-medium text-gray-500 text-left">
              <span>Email</span>
              <span className="text-red-500 ml-1 mt-1">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div className="mb-4">
            <label className="block text-[0.65rem] font-medium text-gray-500 text-left">
              <span>Số điện thoại</span>
              <span className="text-red-500 ml-1 mt-1">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <button
            type="button"
            disabled={loading.status === 'loading'}
            onClick={(e) => handleSubmit(e)}
            className="w-full py-2 rounded-md text-white text-sm bg-sky-600 hover:bg-sky-700 cursor-pointer transition-colors"
          >
            Đăng ký
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-600">
          Đã có tài khoản?{' '}
          <Link to="/login" className="text-sky-600 hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
