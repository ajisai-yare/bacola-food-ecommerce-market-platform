import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';

import { BsThreeDots } from 'react-icons/bs';

const NavigationDrawer = () => {
  const location = useLocation();
  const endpoint = location.pathname;

  return (
    <div className="w-40  bg-white shadow-md flex flex-col">
      {/* Product Section */}
      <div className="pl-4 my-2">
        <div className={`flex items-center justify-between text-[0.7rem]`}>
          <div className="flex items-center gap-2 font-semibold">Sản phẩm</div>
        </div>

        <ul className="space-y-2 text-left text-[0.7rem] pt-2">
          <Link to="/product">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/product' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Sản phẩm
            </li>
          </Link>
          <Link to="/category">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/category' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Danh mục
            </li>
          </Link>
        </ul>
      </div>

      {/* Order Sections */}
      <div className="pl-4 mb-2">
        <div
          className={`flex items-center justify-between cursor-pointer text-[0.7rem]`}
        >
          <div className="flex items-center gap-2 font-semibold">Đơn hàng</div>
        </div>
        <ul className="space-y-2 text-left text-[0.7rem] pt-2">
          <Link to="/order">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/order' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Đơn hàng
            </li>
          </Link>
        </ul>
      </div>

      {/* Service Section */}
      <div className="pl-4 mb-2">
        <div
          className={`flex items-center justify-between cursor-pointer text-[0.7rem]`}
        >
          <div className="flex items-center gap-2 font-semibold">Dịch vụ</div>
        </div>
        <ul className="space-y-2 text-left text-[0.7rem] pt-2">
          <Link to="/voucher">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/voucher' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Mã giảm giá
            </li>
          </Link>
          <Link to="/report">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/report' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Báo cáo
            </li>
          </Link>
          <Link to="/review">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/review' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Đánh giá
            </li>
          </Link>
        </ul>
      </div>

      {/* User Section */}
      <div className="pl-4 mb-2">
        <div
          className={`flex items-center justify-between cursor-pointer text-[0.7rem]`}
        >
          <div className="flex items-center gap-2 font-semibold">
            Người dùng
          </div>
        </div>
        <ul className="space-y-2 text-left text-[0.7rem] pt-2">
          <Link to="/user">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/user' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Người dùng
            </li>
          </Link>
          <Link to="/supplier">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/supplier' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Người bán
            </li>
          </Link>
        </ul>
      </div>

      {/* Statistic Section */}
      <div className="pl-4 mb-2">
        <div
          className={`flex items-center justify-between cursor-pointer text-[0.7rem]`}
        >
          <div className="flex items-center gap-2 font-semibold">Thống kê</div>
        </div>
        <ul className="space-y-2 text-left text-[0.7rem] pt-2">
          <Link to="/statistic/user">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/statistic/user' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Thống kê người dùng
            </li>
          </Link>
          <Link to="/statistic/product">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/statistic/product' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Thống kê sản phẩm
            </li>
          </Link>
          <Link to="/statistic/order">
            <li
              className={`hover:text-green-600 cursor-pointer mb-2 ${endpoint === '/statistic/order' ? 'text-green-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              Thống kê đơn hàng
            </li>
          </Link>
        </ul>
      </div>

      {/* CMS Section */}
      <div className="pl-4 mb-2">
        <Link
          to="/setting/general"
          className={`flex items-center justify-between cursor-pointer text-[0.7rem]`}
        >
          <div className="flex items-center gap-2 font-semibold">
            Cài đặt hệ thống
          </div>
        </Link>
      </div>
    </div>
  );
};

export default NavigationDrawer;
