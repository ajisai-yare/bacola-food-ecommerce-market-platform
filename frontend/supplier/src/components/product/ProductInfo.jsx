import { FormatPrice, FormatNumberToK } from '../../utils';

import { FaStar, FaTruck } from 'react-icons/fa';

const ProductInfo = ({ item, qty, onQtyChange, onAddToCart }) => {
  const handleInputQuantity = (e) => {
    const value = e.target.value;
    // Nếu không phải là số thì bỏ qua
    if (isNaN(value)) return;
    onQtyChange(Number(value));
  };
  return (
    <div className="flex flex-col gap-4 w-full items-start">
      {/* Title */}
      <h2 className="text-xs md:text-[0.9rem] leading-tight font-semibold">
        {item?.name}
      </h2>

      {/* Rating */}
      <div className="flex items-center gap-2 text-xs cursor-pointer">
        <div className="">4.9</div>
        <div className="flex text-yellow-400">
          {Array.from({ length: 5 }).map((_, i) => (
            <FaStar key={i} />
          ))}
        </div>
        <span className="text-gray-500 border-l pl-2">
          {FormatNumberToK(260)} đánh giá
        </span>
      </div>

      {/* Price */}
      {item?.price?.discount_price > 0 ? (
        <div className="flex items-baseline gap-2 bg-gray-50">
          <span className="text-[1.1rem] text-red-600 leading-tight">
            {FormatPrice(item?.price?.discount_price)}
          </span>
          <span className="text-xs text-gray-500 font-normal line-through">
            {FormatPrice(item?.price?.base_price)}
          </span>
          <span className="text-[0.5rem] text-red-600 bg-red-100 px-1 rounded font-semibold">
            {Math.round(
              ((item?.price?.base_price - item?.price?.discount_price) /
                item?.price?.base_price) *
                100
            )}
            %
          </span>
        </div>
      ) : (
        <div className="flex items-baseline gap-2 bg-gray-50">
          <span className="text-[1.1rem] text-red-600 leading-tight">
            {FormatPrice(item?.price?.base_price)}
          </span>
        </div>
      )}

      {/* Shipping */}
      <div className="py-1 text-[0.65rem] flex flex-row gap-4">
        <div className="flex items-center gap-2 mb-1 text-gray-500">
          <span className="">Vận chuyển</span>
        </div>
        <div className="flex flex-row justify-end items-center gap-2">
          <FaTruck className="text-green-500" />
          <p className="text-gray-600 ">
            Miễn phí vận chuyển cho đơn từ 15.000₫
          </p>
        </div>
      </div>

      {/* Quantity */}
      <div className="flex flex-row gap-4">
        <p className="text-[0.65rem] font-medium mb-2 text-gray-500">
          Số lượng
        </p>
        <div className="flex items-center text-[0.55rem] border h-5 ">
          <button
            className={`border-r px-2  ${qty <= 1 ? 'text-gray-300' : 'cursor-pointer'}`}
            onClick={() => onQtyChange(qty - 1)}
            disabled={qty <= 1 ? true : false}
          >
            -
          </button>
          <input
            type="text"
            className="text-center w-5"
            value={qty}
            onChange={handleInputQuantity}
          />
          <button
            className="border-l px-2 cursor-pointer"
            onClick={() => onQtyChange(qty + 1)}
          >
            +
          </button>
        </div>
      </div>

      {/* Desktop Buy Buttons */}
      <div className="hidden md:flex gap-4 mt-6 text-xs w-full">
        <button
          className="flex-1 border border-red-500 text-red-500 rounded-lg py-3 font-semibold hover:bg-red-50 cursor-pointer"
          onClick={onAddToCart}
        >
          Thêm Vào Giỏ Hàng
        </button>

        <button className="flex-1 bg-red-500 text-white rounded-lg py-3 font-semibold hover:bg-red-600 cursor-pointer">
          Mua Ngay
        </button>
      </div>
    </div>
  );
};

export default ProductInfo;
