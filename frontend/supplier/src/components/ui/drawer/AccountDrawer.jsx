import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';

// Icons
import { FaRegUser } from 'react-icons/fa';
import { FaListUl } from 'react-icons/fa';
import { FaRegEdit } from 'react-icons/fa';
import { LuLogOut } from 'react-icons/lu';

// Dispatch
import { logout } from '../../../store/slice/authSlice';

// Service
import AuthService from '../../../services/auth.service.js';

const AccountDrawer = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isOpenAccount, setIsOpenAccount] = useState(false);

  const handleLogout = () => {
    const authService = new AuthService();
    authService.logout();
    navigate('/login');
    dispatch(logout());
  };

  useEffect(() => {
    if (location.pathname.startsWith('/user/account')) {
      setIsOpenAccount(true);
    } else if (location.pathname.startsWith('/user/setting')) {
      setIsOpenAccount(true);
    } else null;
  }, [location.pathname]);
  return (
    <div className="drawer drawer-open size-fit mt-5 md:pt-0">
      <input type="checkbox" className="drawer-toggle" />
      <div className="drawer-side">
        <label
          htmlFor="my-drawer-3"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <div className="drawer-user w-56 flex flex-row items-between justify-center gap-4 mb-5">
          <div>
            <img
              src="/home-banner-15.png"
              alt="user avatar"
              className="w-12 h-12 rounded-full mx-auto mb-2"
            />
          </div>
          <div className="text-center text-sm font-medium">
            <div className="font-semibold mb-1">Nguyễn Văn A</div>
            <div
              className="hover:text-sky-500 flex items-baseline justify-start cursor-pointer"
              onClick={() => handleLogout()}
            >
              <span className=" cursor-pointer text-xs">Đăng xuất</span>
              <LuLogOut className="inline ml-1 " />
            </div>
          </div>
        </div>
        <ul className="menu bg-base-200 rounded-box w-56 gap-2 ">
          <li>
            <Link to="/user/account">
              <FaRegUser className="text-lg text-sky-500" />
              <span className="hover:text-sky-500">Tài Khoản Của Tôi</span>
            </Link>
            {isOpenAccount && (
              <ul className="text-xs">
                <li>
                  <Link
                    to="/user/account/profile"
                    className={
                      location.pathname === '/user/account/profile'
                        ? 'text-sky-500'
                        : ''
                    }
                  >
                    Hồ Sơ
                  </Link>
                </li>
                <li>
                  <Link
                    to="/user/account/address"
                    className={
                      location.pathname === '/user/account/address'
                        ? 'text-sky-500'
                        : ''
                    }
                  >
                    Địa chỉ
                  </Link>
                </li>
                <li>
                  <Link
                    to="/user/setting/privacy"
                    className={
                      location.pathname === '/user/setting/privacy'
                        ? 'text-sky-500'
                        : ''
                    }
                  >
                    Quyền riêng tư
                  </Link>
                </li>
              </ul>
            )}
          </li>
          <li>
            <Link to="/user/order">
              <FaListUl className="text-lg text-amber-500" />
              <span
                className={` hover:text-sky-500 ${
                  location.pathname === '/user/order' ? 'text-sky-500' : ''
                }`}
              >
                Đơn Mua
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AccountDrawer;
