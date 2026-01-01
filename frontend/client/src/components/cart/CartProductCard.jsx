import { Link } from 'react-router-dom';
import { useState } from 'react';
import { FormatPrice } from '../../utils';
import { toast } from 'react-toastify';

const CartProductCard = ({ item, onQuantityChange, onRemoveItem }) => {
  const [quantity, setQuantity] = useState(item?.quantity);

  const increaseQuantity = () => {
    const newQty = quantity + 1;
    setQuantity(newQty);
    onQuantityChange(item?.cart_id, item?.product_id, newQty);
  };

  const decreaseQuantity = () => {
    if (quantity <= 1) {
      onRemoveItem(item?._id);
      return;
    }
    const newQty = quantity - 1;
    setQuantity(newQty);
    onQuantityChange(item?.cart_id, item?.product_id, newQty);
  };

  const handleInputChange = (e) => {
    const newQty = Number(e.target.value);
    if (newQty < 1) {
      toast.error('Số lượng sản phẩm phải lớn hơn hoặc bằng 1');
      return;
    }
    setQuantity(newQty);
    onQuantityChange(item?.cart_id, item?.product_id, newQty);
  };

  return (
    <div className="flex flex-row items-center py-2 border-b border-gray-200 ">
      <div className="w-16 h-16 flex-shrink-0 overflow-hidden ">
        <img
          src={item?.images[0]?.image_url}
          className="object-cover w-full h-full"
        />
      </div>
      <div className="flex-grow justify-start items-start text-left ml-2">
        <h3 className="text-lg font-semibold mb-1">
          <Link
            to={`/product/${item?._id}`}
            className="text-xs font-semibold text-neutral-600 text-left line-clamp-2 min-h-[1.5rem]"
            title={item?.product.name}
          >
            {item?.product.name}
          </Link>
        </h3>
        <div className="flex flex-row text-xs items-start justify-end">
          <button
            className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 rounded-l-md cursor-pointer"
            onClick={() => decreaseQuantity()}
          >
            -
          </button>
          <input
            type="text"
            value={quantity}
            onChange={(e) => handleInputChange(e)}
            className="py-0.5 pl-0.5 w-8 text-center bg-gray-100"
          />
          <button
            className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 rounded-r-md cursor-pointer"
            onClick={() => increaseQuantity()}
          >
            +
          </button>
        </div>
        <div className="text-xs font-semibold text-red-600">
          {FormatPrice(
            item?.latest_price?.discount_price > 0
              ? item?.latest_price?.discount_price
              : item?.latest_price?.base_price
          )}
        </div>
      </div>
    </div>
  );
};

export default CartProductCard;
