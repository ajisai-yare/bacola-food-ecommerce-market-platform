import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CiUser } from 'react-icons/ci';
import CartModal from '../../cart/CartModal';
import FormatPrice from '../../../utils';

const HeaderButton = () => {
  const [price, setPrice] = useState(0.0);

  const updatePrice = (newPrice) => {
    setPrice(newPrice);
  };
  return (
    <>
      <div className="header-button flex items-center justify-end gap-x-4">
        <div className="header-button__item button-user cursor-pointer">
          <Link to="/login">
            <CiUser className="text-4xl text-gray-800 border p-2 rounded-full border-gray-300" />
          </Link>
        </div>
        <div className="header-button__item button-price cursor-pointer">
          <span className="text-md text-gray-600 font-semibold">
            {FormatPrice(price)}
          </span>
        </div>
        <CartModal onChangeTotal={updatePrice} />
      </div>
    </>
  );
};

export default HeaderButton;
