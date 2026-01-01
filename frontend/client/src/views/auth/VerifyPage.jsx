import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

// Services
import AuthService from '../../services/auth.service.js';

const VerifyPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState({ status: '', message: '' });

  const verifyAccount = async () => {
    try {
      setLoading({ status: 'loading', message: 'Đang xác thực tài khoản...' });
      const authService = new AuthService();
      const res = await authService.verifyAccount(token);
      toast.success(res.message);
      setLoading({ status: 'success', message: res.message });
      navigate('/login');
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
  }, [token, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      {loading.status === 'loading' ? (
        <div className="p-6 bg-white rounded-lg shadow-md">
          <p className="text-blue-600">{loading.message}</p>
        </div>
      ) : loading.status === 'success' ? (
        <div className="p-6 bg-white rounded-lg shadow-md">
          <p className="text-green-600">{loading.message}</p>
        </div>
      ) : loading.status === 'error' ? (
        <div className="p-6 bg-white rounded-lg shadow-md">
          <p className="text-red-600">{loading.message}</p>
        </div>
      ) : null}
    </div>
  );
};

export default VerifyPage;
