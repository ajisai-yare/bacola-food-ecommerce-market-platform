import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CiUser } from 'react-icons/ci';
import CartModal from '../../cart/CartModal';
import { FormatPrice } from '../../../utils';
import { useSelector } from 'react-redux';

import CartItemService from '../../../services/cartitem.service';

const HeaderButton = () => {
  const [price, setPrice] = useState(0);
  const [cartItems, setCartItems] = useState([]);

  // Lấy user từ Redux store
  const user = useSelector((state) => state.auth.user);
  const cart = useSelector((state) => state.auth.cart);
  const cartUpdatedTrigger = useSelector(
    (state) => state.auth.cartUpdatedTrigger
  );

  const updateQuantity = async (cartId, productId, newQuantity) => {
    const cartItemService = new CartItemService();
    try {
      console.log('Updating quantity:', newQuantity);
      await cartItemService.addItemToMyCart(cartId, productId, newQuantity);
      fetchItems();
    } catch (error) {
      console.error('Error updating cart item quantity:', error);
    }
  };

  const removeItem = async (cartItemId) => {
    const cartItemService = new CartItemService();
    try {
      await cartItemService.removeItemFromMyCart(cartItemId);
      fetchItems();
    } catch (error) {
      console.error('Error removing cart item:', error);
    }
  };

  const clearCart = async () => {
    const cartItemService = new CartItemService();
    try {
      await cartItemService.clearMyCart(cart._id);
      console.log('cartid:', cart._id);
      fetchItems();
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  const fetchItems = async () => {
    const cartItemService = new CartItemService();
    try {
      const response = await cartItemService.getAllMyCartItems(cart._id);
      setCartItems(response?.data?.cartItems || []);
      let total = 0;
      response?.data?.cartItems?.forEach((item) => {
        const basePrice = Number(item.price?.base_price || 0);
        const discountPrice = Number(item.price?.discount_price || 0);

        const itemPrice = discountPrice > 0 ? discountPrice : basePrice;
        const quantity = Number(item.quantity || 1);
        total += itemPrice * quantity;
      });
      setPrice(total);
    } catch (error) {
      console.error('Error fetching cart items:', error);
    }
  };

  useEffect(() => {
    if (cart) {
      fetchItems();
    }
  }, [cart, cartUpdatedTrigger]);

  return (
    <div className="header-button flex items-center justify-end gap-x-4">
      {/* Avatar / Login */}
      <div className="header-button__item button-user cursor-pointer">
        {user ? (
          // Nếu đã đăng nhập và có user trong Redux
          <Link
            to="/user/account/profile"
            className="block size-11"
            title={user.username}
          >
            <img
              src={user.avatar || '/default-avt.jpg'} // avatar fallback
              alt="User Avatar"
              className="rounded-full object-cover"
            />
          </Link>
        ) : (
          // Chưa đăng nhập: show CiUser
          <Link to="/login">
            <CiUser className="text-4xl text-gray-800 border p-2 rounded-full border-gray-300" />
          </Link>
        )}
      </div>

      {/* Tổng giá */}
      {user && price > 0 && (
        <div className="header-button__item button-price cursor-pointer">
          <span className="text-md text-gray-600 font-semibold">
            {FormatPrice(price)}
          </span>
        </div>
      )}

      {/* Cart */}
      <CartModal
        items={cartItems}
        onQuantityChange={updateQuantity}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
      />
    </div>
  );
};

export default HeaderButton;
