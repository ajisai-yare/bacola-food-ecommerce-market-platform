// import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';

import { BsThreeDots } from 'react-icons/bs';

const NavigationDrawer = () => {
  const location = useLocation();
  const endpoint = location.pathname;

  return (
    <div className="w-45  bg-white shadow-md flex flex-col flex-shrink-0 border-r overflow-y-auto fixed left-0 top-16  h-[calc(100vh-64px)]">
      {/* Product Section */}
      <div className="pl-4 my-4">
        <div className="flex items-center gap-2 font-semibold text-xs">
          <span>Quản lý sản phẩm</span>
        </div>
        <ul className="space-y-2 text-left text-[0.7rem] pt-2">
          <Link to="/product/list">
            <li
              className={`hover:text-orange-600 cursor-pointer mb-2 ${endpoint === '/product/list' ? 'text-orange-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              <span className="">Quản lý sản phẩm</span>
            </li>
          </Link>
          <Link to="/product/inventory">
            <li
              className={`hover:text-orange-600 cursor-pointer mb-2 ${endpoint === '/product/inventory' ? 'text-orange-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              <span className="">Quản lý tồn kho</span>
            </li>
          </Link>
        </ul>
      </div>

      {/* Order Sections */}
      <div className="pl-4 mb-4">
        <div className="flex items-center gap-2 font-semibold text-xs">
          <span>Quản lý sản phẩm</span>
        </div>
        <ul className="space-y-2 text-left text-[0.7rem] pt-2">
          <Link to="/order/list">
            <li
              className={`hover:text-orange-600 cursor-pointer mb-2 ${endpoint === '/order' ? 'text-orange-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              <span className="">Quản lý đơn hàng</span>
            </li>
          </Link>
          <Link to="/order/refund">
            <li
              className={`hover:text-orange-600 cursor-pointer mb-2 ${endpoint === '/order/refund' ? 'text-orange-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              <span className="">Đơn trả hàng hoàn tiền</span>
            </li>
          </Link>
        </ul>
      </div>

      {/* Service Section */}
      <div className="pl-4 mb-4">
        <div
          className={`flex items-center justify-between cursor-pointer text-[0.7rem]
             ${endpoint.startsWith('/service') || endpoint === '/dashboard/service' ? 'border-r-2 border-orange-600 text-orange-600 font-semibold' : ''}`}
        >
          <div className="flex items-center gap-2 font-semibold text-xs">
            <span>Phản hồi & Ưu đãi</span>
          </div>
          <span
            className={`mr-3 ${endpoint.startsWith('/service') || endpoint === '/dashboard/service' ? 'text-orange-600' : 'text-gray-200'}`}
          ></span>
        </div>
        <ul className="space-y-2 text-left text-[0.7rem] pt-2">
          <Link to="/report/list">
            <li
              className={`hover:text-orange-600 cursor-pointer mb-2 ${endpoint === '/report/list' ? 'text-orange-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              <span className="">Quản lý tố cáo</span>
            </li>
          </Link>
          <Link to="/review/list">
            <li
              className={`hover:text-orange-600 cursor-pointer mb-2 ${endpoint === '/review/list' ? 'text-orange-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              <span className="">Quản lý đánh giá</span>
            </li>
          </Link>
        </ul>
      </div>

      {/* Statistic Section */}
      <div className="pl-4 mb-4">
        <div
          className={`flex items-center justify-between cursor-pointer text-[0.7rem]
             ${endpoint.startsWith('/statistic') ? 'border-r-2 border-orange-600 text-orange-600 font-semibold' : ''}`}
        >
          <div className="flex items-center gap-2 font-semibold text-xs">
            <span>Thống kê </span>
          </div>
        </div>
        <ul className="space-y-2 text-left text-[0.7rem] pt-2">
          <Link to="/statistic/product">
            <li
              className={`hover:text-orange-600 cursor-pointer mb-2 ${endpoint === '/statistic/product' ? 'text-orange-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              <span className="">Thống kê sản phẩm</span>
            </li>
          </Link>
          <Link to="/statistic/order">
            <li
              className={`hover:text-orange-600 cursor-pointer mb-2 ${endpoint === '/statistic/order' ? 'text-orange-600' : ''}`}
            >
              <BsThreeDots className="inline-block text-[0.625rem] mr-2" />
              <span className="">Thống kê đơn hàng</span>
            </li>
          </Link>
        </ul>
      </div>

      {/* Setting Section */}
      <div className="pl-4 mb-4">
        <Link
          to="/setting"
          className={`flex items-center justify-between cursor-pointer text-[0.7rem]
             ${endpoint.startsWith('/setting') ? 'border-r-2 border-orange-600 text-orange-600 font-semibold' : ''}`}
        >
          <div className="flex items-center gap-2 font-semibold text-xs">
            <span>Cài đặt cửa hàng</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default NavigationDrawer;
