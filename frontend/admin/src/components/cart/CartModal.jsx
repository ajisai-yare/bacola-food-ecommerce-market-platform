import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

// Icons
import { IoCartOutline } from 'react-icons/io5';
import { FaShoppingBag } from 'react-icons/fa';

// Components
import CartProductCard from './CartProductCard';
import { FormatPrice } from '../../utils';

const CartModal = ({ onChangeTotal }) => {
  const [isShowCart, setIsShowCart] = useState(false);

  const [cartItems, setCartItems] = useState([
    {
      name: 'Apple',
      quantity: 2,
      price: 3000,
      image: '/product/product-image_1.png',
    },
    {
      name: 'Banana',
      quantity: 1,
      price: 1000,
      image: '/product/product-image_2.png',
    },
    {
      name: 'Orange',
      quantity: 3,
      price: 2000,
      image: '/product/product-image_3.png',
    },
    {
      name: 'Grapes',
      quantity: 1,
      price: 2500,
      image: '/product/product-image_4.png',
    },
  ]);

  const openCart = () => setIsShowCart(true);
  const closeCart = () => setIsShowCart(false);

  const updateQuantity = (index, newQuantity) => {
    setCartItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const getTotalPrice = (items) => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  useEffect(() => {
    if (onChangeTotal) {
      onChangeTotal(getTotalPrice(cartItems));
    }
  }, [cartItems, onChangeTotal]);

  return (
    <>
      {/* Nút mở cart */}
      <div className="indicator button-cart cursor-pointer" onClick={openCart}>
        {cartItems.length > 0 && (
          <span className="indicator-item text-[0.55rem] bg-red-500 text-white rounded-full py-1 px-2 top-1 right-0.5">
            {cartItems.length}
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
        {cartItems.length === 0 ? (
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
        <div className="flex flex-col items-center justify-start text-center h-96">
          {cartItems.length === 0 ? (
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
                <a href="/login" className="text-indigo-600 hover:underline">
                  Đăng nhập
                </a>{' '}
                để thanh toán nhanh hơn.
              </div>
            </>
          ) : (
            <div className="w-full px-5 py-2">
              <div className="flex justify-between items-center text-xs pb-1 border-b border-gray-300">
                <div>Sản phẩm</div>
                <div>Giá</div>
              </div>
              <div className="h-80 overflow-y-scroll">
                {cartItems.map((item, index) => (
                  <CartProductCard
                    key={index}
                    item={item}
                    onQuantityChange={(newQuantity) =>
                      updateQuantity(index, newQuantity)
                    }
                  />
                ))}
              </div>
              <div className="h-20">
                <div className="flex justify-between items-center text-sm font-semibold border-t border-gray-300 pt-2">
                  <span>Tổng cộng</span>
                  <span className="text-lg text-red-600">
                    {FormatPrice(getTotalPrice(cartItems))}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1 text-left">
                  Đã bao gồm VAT nếu có. Mã giảm giá và phí vận chuyển sẽ được
                  áp dụng khi bạn thanh toán
                </div>
                <Link to="/checkout">
                  <div
                    className="mt-3 py-3 text-sm bg-red-500 text-white rounded-md"
                    onClick={closeCart}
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
