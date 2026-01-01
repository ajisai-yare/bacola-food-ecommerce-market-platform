// Updated SignupPage with supplier fields and mapping user.full_name -> supplier.business_name
// (User's full_name now used as shop name)

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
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
    business_license: '',
    address: '',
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

    if (formData.password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return true;
    }

    if (
      formData.business_license.trim() === '' ||
      formData.address.trim() === ''
    ) {
      setError('Vui lòng điền đầy đủ thông tin nhà bán hàng.');
      return true;
    }

    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (beforeSubmit()) return;

    setLoading({ status: 'loading', message: 'Đang xử lý...' });

    const authService = new AuthService();

    const payload = {
      ...formData,
      business_name: formData.full_name,
    };

    const response = await authService.signUpSupplier(payload);

    if (response.status === 'success') {
      toast.success('Đăng ký thành công!');
      navigate('/login');
    } else {
      setError(response.message || 'Đăng ký thất bại.');
      toast.error(response.message || 'Đăng ký thất bại.');
    }

    setLoading({ status: '', message: '' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div
        className={`w-full max-w-lg p-6 bg-white rounded-2xl shadow-md ${loading.status === 'loading' ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <h1 className="text-lg font-bold mb-4 text-center uppercase text-gray-600">
          Đăng ký tài khoản người bán
        </h1>

        {error && (
          <div className="mb-4 text-xs text-red-700 bg-red-100 p-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-1">
            <label className="block text-[0.65rem] font-medium text-gray-500 text-left mb-1">
              Tên đăng nhập
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border rounded-md"
            />
          </div>
          <div className="flex flex-row space-x-4">
            <div className="flex-1 mb-2">
              <label className="block text-[0.65rem] font-medium text-gray-500 text-left mb-1">
                Mật khẩu
                <span className="ml-1 text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border rounded-md"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-sm"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="mb-1 flex-1">
              <label className="block text-[0.65rem] font-medium text-gray-500 text-left mb-1">
                Xác nhận mật khẩu
                <span className="ml-1 text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border rounded-md"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-sm"
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>
          </div>

          <div className="mb-1">
            <label className="block text-[0.65rem] font-medium text-gray-500 text-left mb-1">
              Email
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border rounded-md"
            />
          </div>

          {/* Supplier Information Fields */}
          <div className="mb-1 mt-3">
            <h2 className="text-xs font-semibold text-gray-600 my-1">
              Thông tin nhà bán hàng
            </h2>
            <div className="mb-1">
              <label className="block text-[0.65rem] font-medium text-gray-500 text-left mb-1">
                Tên cửa hàng
                <span className="ml-1 text-red-500">*</span>
              </label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border rounded-md"
              />
            </div>
            <div className="flex flex-row space-x-4">
              <div className="mb-1 flex-1">
                <label className="block text-[0.65rem] font-medium text-gray-500 text-left mb-1">
                  Mã số thuế
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="business_license"
                  value={formData.business_license}
                  onChange={handleChange}
                  className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border rounded-md"
                />
              </div>

              <div className="mb-1 flex-1">
                <label className="block text-[0.65rem] font-medium text-gray-500 text-left mb-1">
                  Số điện thoại
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border rounded-md"
                />
              </div>
            </div>

            <div className="mb-1">
              <label className="block text-[0.65rem] font-medium text-gray-500 text-left mb-1">
                Địa chỉ
                <span className="ml-1 text-red-500">*</span>
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-2 py-2 text-[0.65rem] bg-gray-50 border rounded-md"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading.status === 'loading'}
            className="w-full py-2 rounded-md text-white text-sm bg-orange-600 hover:bg-orange-700 cursor-pointer transition-colors mt-4"
          >
            Đăng ký
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-600">
          Đã có tài khoản?{' '}
          <Link to="/login" className="text-orange-600">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
