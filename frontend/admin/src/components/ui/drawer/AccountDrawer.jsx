import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

// Icons
import { FaRegBell } from 'react-icons/fa';
import { FaRegUser } from 'react-icons/fa';
import { FaListUl } from 'react-icons/fa';
import { TbRosetteDiscount } from 'react-icons/tb';
import { FaRegEdit } from 'react-icons/fa';

const AccountDrawer = () => {
  const location = useLocation();
  // const [isOpenNotification, setIsOpenNotification] = useState(false);
  const [isOpenAccount, setIsOpenAccount] = useState(false);

  // When location changes, if pathname is /user/notification/*, open notification drawer
  useEffect(() => {
    // if (location.pathname.startsWith('/user/notification')) {
    //   setIsOpenNotification(true);
    // } else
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
            <div className="hover:text-sky-500">
              <FaRegEdit className="inline mr-1" />
              <span className=" cursor-pointer">Sửa hồ sơ</span>
            </div>
          </div>
        </div>
        <ul className="menu bg-base-200 rounded-box w-56 gap-2 ">
          {/* <li className="hover:text-sky-500 ">
            <Link to="/user/notification">
              <FaRegBell className="text-lg text-orange-500" />
              <span className="hover:text-sky-500">Thông báo</span>
            </Link>
            {isOpenNotification && (
              <ul className="text-xs">
                <li>
                  <Link
                    to="/user/notification/order"
                    className={
                      location.pathname === '/user/notification/order'
                        ? 'text-sky-500'
                        : ''
                    }
                  >
                    Cập nhật đơn hàng
                  </Link>
                </li>
                <li>
                  <Link
                    to="/user/notification/discount"
                    className={
                      location.pathname === '/user/notification/discount'
                        ? 'text-sky-500'
                        : ''
                    }
                  >
                    Khuyến mãi
                  </Link>
                </li>
              </ul>
            )}
          </li> */}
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
                {/* <li>
                  <Link
                    to="/user/account/payment"
                    className={
                      location.pathname === '/user/account/payment'
                        ? 'text-sky-500'
                        : ''
                    }
                  >
                    Ngân hàng
                  </Link>
                </li> */}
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
                {/* <li>
                  <Link
                    to="/user/account/setting"
                    className={
                      location.pathname === '/user/setting/notification'
                        ? 'text-sky-500'
                        : ''
                    }
                  >
                    Cài đặt thông báo
                  </Link>
                </li> */}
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
          {/* <li>
            <Link to="/user/voucher-wallet">
              <TbRosetteDiscount className="text-2xl text-orange-500" />
              <span
                className={
                  location.pathname === '/user/voucher-wallet'
                    ? 'text-sky-500'
                    : ''
                }
              >
                <span className="hover:text-sky-500">Kho Voucher</span>
              </span>
            </Link>
          </li> */}
        </ul>
      </div>
    </div>
  );
};

export default AccountDrawer;
