import { Link } from 'react-router-dom';
import { useState } from 'react';
import { FormatPrice } from '../../utils';

const CartProductCard = ({ item, onQuantityChange }) => {
  const [quantity, setQuantity] = useState(item.quantity);

  const increaseQuantity = () => {
    const newQty = quantity + 1;
    setQuantity(newQty);
    onQuantityChange(newQty);
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      const newQty = quantity - 1;
      setQuantity(newQty);
      onQuantityChange(newQty);
    }
  };

  return (
    <div className="flex flex-row items-center py-2 border-b border-gray-200">
      <div>
        <img
          src={item.image}
          alt={item.name}
          className="w-20 h-20 object-cover rounded-md"
        />
      </div>
      <div className="flex-grow justify-start items-start text-left ml-2">
        <h3 className="text-lg font-semibold mb-1">
          <Link
            to={`/product/${item.id}`}
            className="text-xs font-semibold text-neutral-600 text-left line-clamp-2 min-h-[1.5rem]"
            title={item.name}
          >
            {item.name}
          </Link>
        </h3>
        <div className="flex flex-row text-xs items-start justify-end">
          <button
            className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 rounded-l-md cursor-pointer"
            onClick={decreaseQuantity}
          >
            -
          </button>
          <input
            type="text"
            value={quantity}
            onChange={(e) => {
              const newQty = Number(e.target.value) || 1;
              setQuantity(newQty);
              onQuantityChange(newQty);
            }}
            className="py-0.5 pl-0.5 w-8 text-center bg-gray-100"
          />
          <button
            className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 rounded-r-md cursor-pointer"
            onClick={increaseQuantity}
          >
            +
          </button>
        </div>
        <div className="text-xs font-semibold text-red-600">
          {FormatPrice(item.price * quantity)}
        </div>
      </div>
    </div>
  );
};

export default CartProductCard;
