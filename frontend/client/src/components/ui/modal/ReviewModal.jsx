import { useState } from 'react';
import { toast } from 'react-toastify';
// Components
import OrderItemCard from '../../order/checkout/OrderItemCard.jsx';

const ReviewModal = ({ items, sellerName, onClose, onSubmit }) => {
  // Tạo state cho từng sản phẩm
  const [reviewData, setReviewData] = useState(
    items?.map((item) => ({
      _id: item._id || null,
      target_id: item.product_id || item.product._id,
      rating: item.rating ? item.rating : 0,
      comment: item.comment ? item.comment : '',
    }))
  );

  const updateRating = (index, value) => {
    const updated = [...reviewData];
    updated[index].rating = value;
    setReviewData(updated);
  };

  const updateComment = (index, value) => {
    const updated = [...reviewData];
    updated[index].comment = value;
    setReviewData(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    for (const item of reviewData) {
      if (item.rating === 0) {
        toast.error('Vui lòng đánh giá tất cả sản phẩm trước khi gửi');
        return;
      }
    }

    // Gửi toàn bộ reviewData 1 lần
    onSubmit(reviewData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white w-full max-w-xl rounded-xs shadow-xl overflow-auto max-h-[90vh]">
        <div className="px-5 pt-2  flex items-center justify-between">
          <h2 className="text-lg font-semibold mb-1">Đánh giá sản phẩm</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-black cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div>
          {items.map((item, index) => (
            <div
              key={item.product_id ? item.product._id : item.product._id}
              className="border-y px-5 py-2 bg-gray-50 mt-2"
            >
              <OrderItemCard item={item} sellerName={sellerName} />

              {/* Rating */}
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => updateRating(index, star)}
                    className={`text-sm cursor-pointer ${
                      reviewData[index].rating >= star
                        ? 'text-orange-500'
                        : 'text-gray-300'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>

              {/* Comment */}
              <textarea
                className="w-full border border-gray-300 rounded-xs p-2 mt-2 focus:outline-none text-xs"
                rows={3}
                placeholder="Đánh giá của bạn..."
                value={reviewData[index].comment}
                onChange={(e) => updateComment(index, e.target.value)}
              />
            </div>
          ))}

          {/* Buttons */}
          <div className="flex justify-end gap-2 my-3">
            <button
              type="button"
              className="px-3 py-2 text-xs rounded-xs bg-gray-300 hover:bg-gray-400 text-gray-700 cursor-pointer"
              onClick={onClose}
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-3 py-2 mr-4 text-xs rounded-xs bg-sky-500 hover:bg-sky-600 text-white cursor-pointer"
            >
              Gửi đánh giá
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
