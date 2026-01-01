import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';

import { cartUpdated } from '../../store/slice/authSlice.js';
import { FormatPrice } from '../../utils';

// service
import CartItemService from '../../services/cartitem.service.js';

const ExpandProductModal = ({ item, onClose }) => {
  const user = useSelector((state) => state.auth.user);
  const cart = useSelector((state) => state.auth.cart);
  const dispatch = useDispatch();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Hãy đăng nhập để thêm sản phẩm vào giỏ hàng');
      return;
    }
    try {
      const cartItemService = new CartItemService();
      await cartItemService.addItemToMyCart(cart._id, item._id, quantity);
      dispatch(cartUpdated());
      onClose();
    } catch (error) {
      console.error('Error adding item to cart:', error);
      toast.error('Không thể thêm sản phẩm vào giỏ hàng');
    }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      <div className="relative bg-white px-6 p-6 rounded-lg w-lg shadow-xl z-50 h-fit flex flex-col">
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
          {/* Left: Product Image */}
          <div className="flex justify-center items-center w-full h-40 md:h-50">
            <Swiper
              spaceBetween={10}
              slidesPerView={1}
              autoplay={{ delay: 3000 }}
              modules={[Autoplay]}
              className="w-full h-full"
            >
              {item?.images?.length > 0 ? (
                item.images.map((img) => (
                  <SwiperSlide
                    key={img._id}
                    className="flex justify-center items-center"
                  >
                    <img
                      src={img.image_url}
                      loading="lazy"
                      className="w-full h-full object-contain"
                      alt={`${item?.name} image`}
                    />
                  </SwiperSlide>
                ))
              ) : (
                <div>No images available</div>
              )}
            </Swiper>
          </div>

          {/* Right: Product Info */}
          <div className="md:col-span-2">
            <h2 className="text-xl font-semibold text-left mt-3">
              {item?.name}
            </h2>

            {/* Price */}
            <div className="flex items-baseline gap-2 justify-between">
              {item?.latest_price?.discount_price ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-red-600 text-md font-bold">
                    {FormatPrice(item?.latest_price?.discount_price)}
                  </span>
                  <span className="line-through text-gray-300 text-sm">
                    {FormatPrice(item?.latest_price?.base_price)}
                  </span>
                </div>
              ) : (
                <span className="text-red-600 text-md font-bold">
                  {FormatPrice(item?.latest_price?.base_price)}
                </span>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="flex flex-row justify-between gap-4 mb-2">
              <div className="flex items-center gap-3 mb-4">
                <button
                  onClick={() => setQuantity(quantity - 1)}
                  className="size-7 flex items-center justify-center bg-gray-200 rounded-full cursor-pointer"
                >
                  -
                </button>
                <span className="text-[0.8rem] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="size-7 flex items-center justify-center bg-gray-200 rounded-full cursor-pointer"
                >
                  +
                </button>
              </div>
              <div className="flex flex-col gap-2"></div>
            </div>
            <button
              className="w-full bg-indigo-800 hover:bg-indigo-900  text-white py-3 rounded-full font-semibold text-sm cursor-pointer"
              onClick={handleAddToCart}
            >
              Thêm vào giỏ hàng
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.getElementById('modal-root')
  );
};
export default ExpandProductModal;
