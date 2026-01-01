import { useDispatch, useSelector } from 'react-redux';
import { logout, generalSettingUpdate } from '../../store/slice/authSlice.js';
import { useEffect } from 'react';
import SettingService from '../../services/setting.service.js';
// components
import NotificationDropdown from '../../components/notification/NotificationModal.jsx';

// icon
import { FiLogOut } from 'react-icons/fi';

const Header = () => {
  const dispatch = useDispatch();
  const general = useSelector((state) => state.auth.general);
  const admin_sitename = general?.admin_sitename || 'Admin Panel';

  const handleLogout = () => {
    // dispatch logout action
    dispatch(logout());
  };

  const fetchSetting = async () => {
    try {
      const settingService = new SettingService();
      const response = await settingService.getSettings();
      if (response.status === 'success') {
        dispatch(generalSettingUpdate(response.data.general));
      }
    } catch (error) {
      console.error('Lỗi khi lấy cài đặt: ', error);
    }
  };

  useEffect(() => {
    fetchSetting();
  }, []);
  return (
    <header className="header flex items-center justify-between py-1 px-3 bg-white border-b">
      <div className="header-left">
        <div className="header-title text-sm font-semibold">
          {admin_sitename}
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
