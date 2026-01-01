import React from 'react';
import { Link } from 'react-router-dom';
import { TbTruckDelivery } from 'react-icons/tb';
import { IoIosArrowDown } from 'react-icons/io';

// Component
import NotificationDropdown from '../ui/modal/NotificationModal.jsx';
const HeaderTop = ({ site_phone }) => {
  return (
    <div className="border-b-1 border-b-neutral-200 py-1 text-neutral-600">
      <div className="flex flex-row m-0 px-20 justify-between items-center ">
        <div className="header-top__navbar w-30 flex flex-row gap-4 items-center justify-between">
          <div>
            <Link
              to={{ pathname: '/user/order' }}
              className="no-underline text-[11px] hover:text-sky-300"
            >
              Theo dõi đơn hàng
            </Link>
          </div>
        </div>
        <div className="header-top__extension flex flex-row gap-4 items-center justify-center">
          <div className="header-top__delivery flex flex-row items-center gap-3">
            <TbTruckDelivery className="text-sky-300" />
            <span className="text-[11px]">
              Miễn phí vận chuyển cho đơn hàng từ 100.000đ
            </span>
          </div>
          <div className="header-top__help flex flex-row border-l-1 border-l-neutral-200 pl-4">
            <div className="helper-info text-[11px]">
              <span className="">Cần trợ giúp? Gọi chúng tôi:</span>
              {/* Help Phone will render*/}
              <span className="text-sky-300"> {site_phone}</span>
            </div>
          </div>
          <NotificationDropdown />
        </div>
      </div>
    </div>
  );
};

export default HeaderTop;
