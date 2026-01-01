import { toast } from 'react-toastify';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Redux
import { useDispatch, useSelector } from 'react-redux';
import { logout, GeneralSettingsUpdate } from '../../store/slice/authSlice.js';
// Services
import AuthService from '../../services/auth.service.js';
import SettingService from '../../services/setting.service.js';
// components
import NotificationDropdown from '../../components/notification/NotificationModal.jsx';
// icon
import { FiLogOut } from 'react-icons/fi';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const authService = new AuthService();
      const response = await authService.logout();
      if (response.status === 'success') {
        dispatch(logout());
        toast.success('Đăng xuất thành công!');
        navigate('/login');
      } else {
        toast.error(response.message || 'Đăng xuất thất bại!');
      }
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error('Đăng xuất thất bại!');
    }
  };

  const generalSettings = useSelector((state) => state.auth.general);

  const fetchGeneralSettings = async () => {
    try {
      const settingService = new SettingService();
      const response = await settingService.getSettings();
      if (response.status === 'success') {
        dispatch(GeneralSettingsUpdate(response.data.general));
      }
    } catch (error) {
      console.error('Failed to fetch general settings:', error);
    }
  };

  useEffect(() => {
    fetchGeneralSettings();
  }, []);

  return (
    <header
      className="header sticky top-0 z-10 h-[64px]
 flex items-center justify-between py-1 px-3 bg-orange-500 border-b text-gray-100"
    >
      <div className="header-left flex flex-row items-center gap-4">
        <div className="logo bg-white p-2 rounded-full">
          <img src="/favicon.png" alt="Logo" className="h-7 w-auto" />
        </div>
        <div className="header-title text-md font-semibold uppercase">
          {generalSettings?.seller_sitename || 'Seller Panel'}
        </div>
      </div>
      <div className="header-right flex flex-row gap-2">
        <NotificationDropdown className="p-2" />
        <button
          title="Đăng xuất"
          onClick={handleLogout}
          className="relative flex items-center py-2 pr-3 rounded hover:text-gray-500 cursor-pointer"
        >
          <FiLogOut className={`text-md cursor-pointer`} />
        </button>
      </div>
    </header>
  );
};

export default Header;
