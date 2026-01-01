import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AiOutlineExpand } from 'react-icons/ai';
import { FaStar } from 'react-icons/fa';
import { FormatPrice } from '../../utils';
import ExpandProductModal from './ExpandProductModal';

const ProductCard = ({ item, loading }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (loading) {
    return (
      <div className="w-full bg-white border rounded animate-pulse">
        {/* Image */}
        <div className="h-36 bg-gray-200" />

        <div className="p-4 space-y-3">
          {/* Name */}
          <div className="h-3 bg-gray-200 rounded w-full" />
          <div className="h-3 bg-gray-200 rounded w-3/4" />

          {/* Rating */}
          <div className="h-2 bg-gray-200 rounded w-1/2" />

          {/* Price */}
          <div className="h-4 bg-gray-200 rounded w-2/3 ml-auto" />
        </div>
      </div>
    );
  }

  const price = item?.latest_price ? item.latest_price : item.price;

  return (
    <div className="w-full inline-block group relative">
      <div className="bg-gray-50">
        {/* Thumbnail */}
        <div className="relative overflow-hidden pt-1">
          {price?.discount_price && (
            <span className="absolute top-0 left-0 bg-sky-400 text-white text-[0.65rem] font-bold px-2.5 py-1 rounded-sm z-20">
              {100 -
                Math.round((price.discount_price / price.base_price) * 100)}
              %
            </span>
          )}

          <Link to={`/product/${item._id}`}>
            <div className="w-full h-36 flex justify-center items-center p-4">
              <img
                src={
                  item?.images?.find((i) => i.is_main)?.image_url ||
                  '/images/default-product-image.png'
                }
                loading="lazy"
                className="object-contain group-hover:scale-90 transition-transform duration-300"
              />
            </div>
          </Link>

          {/* Hover button */}
          <div
            className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 translate-x-5 
                       group-hover:opacity-100 group-hover:translate-x-0 
                       transition-all duration-300 z-20"
          >
            <button
              className="p-2 bg-white text-gray-600 rounded-full shadow-lg hover:bg-indigo-800 hover:text-white"
              onClick={() => setIsOpen(true)}
            >
              <AiOutlineExpand className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* NAME */}
          <Link
            to={`/product/${item._id}`}
            className="block text-xs font-medium text-neutral-600 line-clamp-2 hover:text-indigo-900 text-left"
            title={item?.name}
          >
            {item?.name}
          </Link>

          {/* Rating */}
          {item?.rating && (
            <div className="flex items-center text-yellow-400 mt-2 mb-2">
              {Array.from({ length: 5 }, (_, i) => (
                <FaStar
                  key={i}
                  className={`w-2.5 h-2.5 ${
                    i < item.rating ? 'fill-current' : 'text-gray-300'
                  }`}
                />
              ))}
              <span className="ml-2 text-gray-500 text-[0.7rem] font-semibold">
                {item.reviewsCount} review
                {item.reviewsCount > 1 ? 's' : ''}
              </span>
            </div>
          )}

          {/* Price */}
          <div className="mt-3">
            {price?.discount_price ? (
              <div className="flex justify-between items-center">
                <span className="line-through text-gray-300 text-sm">
                  {FormatPrice(price.base_price)}
                </span>
                <span className="text-red-600 text-md">
                  {FormatPrice(price.discount_price)}
                </span>
              </div>
            ) : (
              <div className="text-right text-red-600 text-md">
                {FormatPrice(price.base_price)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {isOpen && (
        <ExpandProductModal
          item={item}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default ProductCard;
