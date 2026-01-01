import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

// Services
import AuthService from '../../services/auth.service.js';

const VerifyPage = () => {
  const { token } = useParams();
  const [loading, setLoading] = useState({ status: '', message: '' });

  const verifyAccount = async () => {
    try {
      setLoading({ status: 'loading', message: 'Đang xác thực tài khoản...' });
      const authService = new AuthService();
      const res = await authService.verifyAccount(token);
      toast.success(res.message);
      setLoading({ status: 'success', message: res.message });
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.message || 'Liên kết không hợp lệ.');
      setLoading({
        status: 'error',
        message: err.response?.data?.message || 'Liên kết không hợp lệ.',
      });
    }
  };

  useEffect(() => {
    verifyAccount();
    document.title = 'Xác thực tài khoản - Bacola Market';
  }, [token]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      {loading.status === 'loading' ? (
        <div className="p-6 bg-white rounded-lg shadow-md">
          <p className="text-blue-600">{loading.message}</p>
        </div>
      ) : loading.status === 'success' ? (
        <div className="p-6 bg-white rounded-lg shadow-md">
          <p className="text-green-600">{loading.message}</p>
          <div className="mt-4">
            <div className="text-gray-700">
              <p className="text-md">
                Tài khoản của bạn đã được xác thực thành công!
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {' '}
                Tài khoản của bạn sẽ được xét duyệt từ 3 đến 5 ngày làm việc.
              </p>
            </div>
            <div className="mt-10">
              <Link to="/login" className="text-orange-600 hover:underline">
                Quay lại đăng nhập
              </Link>
            </div>
          </div>
        </div>
      ) : loading.status === 'error' ? (
        <div className="p-6 bg-white rounded-lg shadow-md">
          <p className="text-red-600">{loading.message}</p>
          <div className="mt-4">
            <Link to="/signup" className="text-orange-600 hover:underline">
              Đăng ký thất bại.Bạn hãy thử lại
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default VerifyPage;
