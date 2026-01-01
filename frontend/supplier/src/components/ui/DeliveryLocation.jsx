import React from 'react';
import { IoIosArrowDown } from 'react-icons/io';
import { CiSearch } from 'react-icons/ci';

const DeliveryLocation = () => {
  return (
    <div className="delivery-location__modal">
      <button
        className="cursor-pointer border-1 p-3 rounded-lg border-neutral-300 shadow-sm hover:shadow-lg transition duration-300 ease-in-out"
        onClick={() =>
          document.getElementById('delivery-location-modal').showModal()
        }
      >
        <div className="flex flex-row gap-4">
          <div className="flex flex-col items-start">
            <div className="text-[10px] font-light text-neutral-400">
              Địa Chỉ
            </div>
            <div className="text-sm font-bold text-indigo-900">
              Địa chỉ của bạn
            </div>
          </div>
          <div className="flex flex-col justify-center items-center">
            <IoIosArrowDown className="text-neutral-400" />
          </div>
        </div>
      </button>
      <dialog id="delivery-location-modal" className="modal">
        <div className="modal-box flex flex-row gap-3">
          <form method="dialog">
            <button className="absolute right-4 top-2 cursor-pointer font-bold">
              ✕
            </button>
          </form>
          <div className="main-content flex flex-col w-110 items-start justify-around">
            <h3 className="font-bold text-lg pb-2">
              Chọn địa chỉ giao hàng của bạn
            </h3>
            <div className="text-xs text-neutral-400 text-left pb-5">
              Hãy chọn địa chỉ giao hàng. Chúng tôi sẽ ước tính chi phí tốt nhất
              cho bạn
            </div>
            <div className="flex flex-row items-center justify-start w-full bg-neutral-100 px-2 rounded-lg">
              <div className="search-icon">
                <CiSearch className="text-neutral-700 text-2xl"></CiSearch>
              </div>
              <input
                type="text"
                placeholder="Nhập địa chỉ giao hàng"
                className="input max-w-xs bg-neutral-100 border-0 focus:outline-none focus:ring-0 focus:border-0 focus:ring-neutral-300 focus:ring-opacity-50"
              />
                      </div>
                      
                      <div className="flex flex-col">
                          <div className="flex flex-row justify-between
                          ">
                              <span>Địa chỉ của bạn</span>
                              <span>Làm mới</span>
                </div>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
};

export default DeliveryLocation;
