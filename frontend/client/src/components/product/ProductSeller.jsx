import React from 'react';
import { useDispatch } from 'react-redux';
import { openSellerChat } from '../../store/slice/authSlice';
// Icons
import { IoMdChatbubbles } from 'react-icons/io';

const ProductSeller = ({ item }) => {
  if (!item) return null;
  const dispatch = useDispatch();

  const handleChat = () => {
    dispatch(openSellerChat(item));
  };

  return (
    <div className="bg-white">
      <div className="flex flex-row justify-start items-center">
        <div className="">
          {item.logo ? (
            <img
              src={item.logo || '/default-avatar.png'}
              alt={item.display_name || 'Seller Avatar'}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 skeleton rounded-full"></div>
          )}
        </div>
        <div className="ml-4">
          <h2 className="text-xs">
            {item.display_name || item.store_name || 'Người bán'}
          </h2>
          <button
            className="mt-1 px-2 py-1 text-[0.575rem] bg-sky-500 text-white rounded curosor-pointer hover:bg-sky-600 flex items-center"
            onClick={handleChat}
          >
            <IoMdChatbubbles className="inline-block mr-1" />
            Chat ngay
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductSeller;
