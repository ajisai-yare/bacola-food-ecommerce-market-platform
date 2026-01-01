import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

// Icons
import { IoCartOutline } from 'react-icons/io5';
import { FaShoppingBag } from 'react-icons/fa';

// Components
import CartProductCard from './CartProductCard';
import { FormatPrice } from '../../utils';

const CartModal = ({ items, onQuantityChange, onRemoveItem, onClearCart }) => {
  const navigate = useNavigate();
  const cart = useSelector((state) => state.auth.cart);
  const [isShowCart, setIsShowCart] = useState(false);

  const openCart = () => setIsShowCart(true);
  const closeCart = () => setIsShowCart(false);

  const getTotalPrice = (items) => {
    return items.reduce((total, item) => {
      const price =
        item?.latest_price?.discount_price > 0
          ? item?.latest_price?.discount_price
          : item?.latest_price?.base_price;
      return total + price * item?.quantity;
    }, 0);
  };

  const handleCheckout = () => {
    closeCart();
    navigate(`/checkout`);
  };

  return (
    <>
      {/* Nút mở cart */}
      <div className="indicator button-cart cursor-pointer" onClick={openCart}>
        {cart && (
          <span className="indicator-item text-[0.55rem] bg-red-500 text-white rounded-full py-1 px-2 top-1 right-0.5">
            {items.reduce((sum, item) => sum + item?.quantity, 0)}
          </span>
        )}
        <IoCartOutline className="text-4xl text-red-500 p-2 rounded-full bg-red-100" />
      </div>

      {/* Overlay */}
      {isShowCart && (
        <div
          className="fixed inset-0 bg-black opacity-20 z-40"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-90 bg-white shadow-lg z-50 transform transition-transform duration-300 ${
          isShowCart ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        {!cart ? (
          <div className="flex justify-end items-center p-5">
            <button
              className="text-sm text-gray-600 cursor-pointer"
              onClick={closeCart}
            >
              ✕
            </button>
          </div>
        ) : (
          <div className="flex justify-between items-center p-5">
            <div className="text-md">Giỏ hàng của bạn</div>
            <button
              className="text-sm text-black font-semibold cursor-pointer"
              onClick={closeCart}
            >
              ✕
            </button>
          </div>
        )}

        {/* Content */}
        <div className="flex flex-col items-center justify-start text-center ">
          {!cart ? (
            <>
              <div className="bg-gray-100 p-4 rounded-full mb-4">
                <FaShoppingBag className="text-red-500 text-4xl" />
              </div>
              <p className="text-gray-700 text-sm mb-5">
                Giỏ hàng của bạn chưa có sản phẩm nào
              </p>
              <button
                onClick={closeCart}
                className="bg-indigo-900 text-white text-sm px-4 py-2 rounded-sm hover:bg-indigo-800 transition mb-8 cursor-pointer"
              >
                Tiếp tục mua sắm
              </button>
              <div className="text-xs text-gray-600">
                <div className="font-semibold mb-2">Bạn đã có tài khoản?</div>
                <Link
                  to="/login"
                  className="text-indigo-600 hover:underline"
                  onClick={closeCart}
                >
                  Đăng nhập
                </Link>{' '}
                để thanh toán nhanh hơn.
              </div>
            </>
          ) : (
            <div className="w-full px-5 py-2">
              <div
                className="flex justify-end  text-xs pb-1 border-b border-gray-300 cursor-pointer hover:text-red-600"
                onClick={onClearCart}
              >
                <div>Xóa tất cả</div>
              </div>
              <div className="h-65 overflow-y-scroll">
                {items.map((item) => (
                  <CartProductCard
                    key={item?._id}
                    item={item}
                    onQuantityChange={onQuantityChange}
                    onRemoveItem={onRemoveItem}
                  />
                ))}
              </div>
              <div className="h-20">
                <div className="flex justify-between items-center text-sm font-semibold border-t border-gray-300 pt-2">
                  <span>Tổng cộng</span>
                  <span className="text-lg text-red-600">
                    {FormatPrice(getTotalPrice(items))}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1 text-left">
                  Mã giảm giá và phí vận chuyển sẽ được áp dụng khi bạn thanh
                  toán
                </div>
                <Link to="/checkout">
                  <div
                    className="mt-3 py-3 text-sm bg-red-500 text-white rounded-md cursor-pointer hover:bg-red-600 text-center"
                    onClick={() => handleCheckout()}
                  >
                    Thanh toán
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartModal;
