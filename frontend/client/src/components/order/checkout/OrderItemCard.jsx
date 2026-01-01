import { Link } from 'react-router-dom';
import { useState } from 'react';
import { FormatPrice } from '../../../utils';

//Icons
import { BsShop } from 'react-icons/bs';

const OrderItemCard = ({ item, sellerName, isCheckout, onQuantityChange }) => {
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
    <div className="flex flex-col items-start py-2 border-b border-gray-200">
      <div className="flex flex-row items-baseline gap-2 text-[0.7rem] mb-0.5">
        <BsShop className="" />
        <div className=" font-semibold">{sellerName}</div>
      </div>
      <div className="flex flex-row w-full h-fit justify-between items-start border-t border-gray-200 pt-2">
        <div className="w-15 h-15 border border-gray-300 flex items-center justify-center bg-white ">
          <img
            src={
              item.image?.image_url
                ? item.image?.image_url
                : item.product_id
                  ? item.product_id.images.find((img) => img.is_main)?.image_url
                  : !item.product_id && item.product
                    ? item?.product_image.image_url
                    : ''
            }
            className="object-contain w-full h-full"
          />
        </div>
        <div className="h-full flex flex-grow justify-between items-start text-left px-2">
          <div className="flex flex-col flex-grow justify-between">
            <Link
              to={`/product/${item.product_id ? item.product_id._id : item?.product?._id}`}
              className="text-xs  text-left line-clamp-2 min-h-[1.5rem]"
              title={
                item.product_id ? item.product_id.name : item?.product?.name
              }
            >
              {item.product_id ? item.product_id.name : item?.product?.name}
            </Link>
            <div className="flex flex-row items-center gap-2">
              {item.price?.discount_price > 0 || item.discount_price > 0 ? (
                <div className="flex flex-row gap-2">
                  <div className="text-xs  text-gray-500 line-through mt-1">
                    {FormatPrice(
                      item.price?.base_price
                        ? item.price?.base_price
                        : item.base_price
                    )}
                  </div>
                  <div className="text-sm  text-red-600">
                    {FormatPrice(
                      item.price?.discount_price
                        ? item.price?.discount_price
                        : item.discount_price
                    )}
                  </div>
                </div>
              ) : item.price ? (
                <div className="text-sm  text-red-600">
                  {FormatPrice(
                    item.price?.base_price
                      ? item.price?.base_price
                      : item.base_price
                  )}
                </div>
              ) : null}
            </div>
          </div>
          {isCheckout ? (
            <div className="flex flex-row text-xs items-end justify-end">
              <button
                className="px-2 py-0.5 bg-gray-50 hover:bg-gray-200 rounded-l-md cursor-pointer"
                onClick={!isCheckout ? null : decreaseQuantity}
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
                className="py-0.5 pl-0.5 w-8 text-center bg-gray-50"
              />
              <button
                className="px-2 py-0.5 bg-gray-50 hover:bg-gray-200 rounded-r-md cursor-pointer"
                onClick={!isCheckout ? null : increaseQuantity}
              >
                +
              </button>
            </div>
          ) : item.quantity ? (
            <div className="text-[0.6rem] text-gray-600 pr-3">
              Số lượng: {item.quantity}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default OrderItemCard;
