import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';

// Icon
import { FaEye } from 'react-icons/fa';
import { FaEyeSlash } from 'react-icons/fa';

// Services
import AuthService from '../../services/auth.service.js';

// Redux actions
import { loginSuccess } from '../../store/slice/authSlice.js';

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState({ status: '', message: '' });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const beforeSubmit = () => {
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Vui lòng điền đầy đủ thông tin.');
      return true;
    }
    if (username.length < 6 || username.length > 20) {
      setError('Tên đăng nhập không hợp lệ');
      return true;
    }
    if (password.length < 6 || password.length > 20) {
      setError('Mật khẩu không hợp lệ');
      return true;
    }
    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading({ status: 'loading', message: 'Đang đăng nhập...' });
    if (beforeSubmit()) return;
    const authService = new AuthService();
    const response = await authService.loginSupplier({ username, password });
    if (response.status === 'success') {
      console.log('Login response:', response);
      dispatch(
        loginSuccess({
          token: response.data.token,
          user: response.data.user,
        })
      );

      toast.success('Đăng nhập thành công!');
      setLoading({ status: 'success', message: 'Đăng nhập thành công!' });
      navigate('/');
    } else {
      setError(response.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
      setLoading({
        status: 'error',
        message: response.message || 'Đăng nhập thất bại. Vui lòng thử lại.',
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div
        className={`w-full max-w-sm p-6 bg-white rounded-2xl shadow-md ${loading.status === 'loading' ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <h1 className="text-lg font-bold mb-6 text-center uppercase text-gray-600">
          Đăng nhập tài khoản Người bán
        </h1>

        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-100 p-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off">
          <label className="block mb-2 text-xs text-left font-semibold text-gray-500">
            Tên đăng nhập
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full mb-2 px-2 py-2 text-xs bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2"
            autoComplete="username"
          />
          <label className="block mb-1 text-xs text-left font-semibold text-gray-500">
            Mật khẩu
          </label>
          <div className="relative mb-4">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-2 py-2 text-xs bg-gray-50 border border-gray-300 rounded-md pr-10 focus:outline-none focus:ring-2"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-600 hover:text-gray-800 cursor-pointer"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <div className="flex items-center justify-between mb-6">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-orange-600 hover:underline hover:text-orange-700"
            >
              Quên mật khẩu?
            </Link>
          </div>

          <button
            type="submit"
            className="w-full py-2 rounded-md text-white font-medium bg-orange-500 hover:bg-orange-600 cursor-pointer transition-colors"
          >
            Đăng nhập
          </button>
        </form>

        <p className="mt-7 text-center text-xs text-gray-600">
          Chưa có tài khoản?{' '}
          <Link to="/signup" className="text-orange-600 hover:underline">
            Đăng ký
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
