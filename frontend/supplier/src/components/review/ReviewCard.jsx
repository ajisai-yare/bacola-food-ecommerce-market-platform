// import { FormatPrice } from '../../../utils';

const ReviewCard = ({ review, onSelect }) => {
  const { rating, comment, status, created_at, user, product, product_image } =
    review;

  return (
    <div
      className="w-full bg-white border border-gray-200 rounded-xs shadow-sm p-3 mb-2 cursor-pointer hover:shadow-md"
      onClick={onSelect}
    >
      {/* HEADER – USER */}
      <div className="flex items-center gap-2 mb-2">
        <img
          src={user?.avatar?.image_url || '/avatar-default.png'}
          alt="avatar"
          className="w-6 h-6 rounded-full object-cover"
        />
        <div className="flex flex-col">
          <span className="text-[0.7rem] font-semibold text-gray-700">
            {user?.full_name || 'Người dùng'}
          </span>
          <span className="text-[0.6rem] text-gray-400">
            {new Date(created_at).toLocaleString('vi-VN')}
          </span>
        </div>
      </div>

      {/* PRODUCT */}
      <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-xs mb-2">
        <img
          src={product_image?.image_url}
          alt={product_image?.image_alt}
          className="w-10 h-10 object-cover rounded"
        />
        <div className="flex flex-col">
          <span className="text-[0.7rem] font-medium text-gray-700">
            {product?.name}
          </span>
          <span className="text-[0.6rem] text-gray-500">
            ID SP: {product?._id}
          </span>
        </div>
      </div>

      {/* RATING */}
      <div className="flex items-center gap-1 mb-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`text-[0.8rem] ${
              i <= rating ? 'text-yellow-400' : 'text-gray-300'
            }`}
          >
            ★
          </span>
        ))}
        <span className="text-[0.65rem] text-gray-500 ml-1">({rating}/5)</span>
      </div>

      {/* COMMENT */}
      <div className="text-[0.7rem] text-gray-700 mb-2 text-left line-clamp-2 truncate">
        {comment}
      </div>

      {/* FOOTER */}
      <div className="flex justify-between items-center text-[0.6rem] text-gray-500 border-t pt-1">
        <span>
          Trạng thái:{' '}
          <span
            className={`font-semibold ${
              status === 'active' ? 'text-green-600' : 'text-red-500'
            }`}
          >
            {status === 'active' ? 'Hiển thị' : 'Ẩn'}
          </span>
        </span>

        <span>ID Review: {review?._id}</span>
      </div>
    </div>
  );
};

export default ReviewCard;
