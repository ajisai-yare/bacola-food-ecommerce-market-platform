import React, { useState, useEffect } from 'react';
// Components
import RatingDistributionChart from './RatingDistributionChart';
// Services
import ReviewService from '../../services/review.service';

const ProductReviewModal = ({ productId, productName, onClose }) => {
  const [reviews, setReviews] = useState([]);
  const [ratingSummary, setRatingSummary] = useState({});

  const fetchReviews = async () => {
    try {
      const reviewService = new ReviewService();
      const response = await reviewService.getProductReviews(productId, {
        limit: 100,
        page: 1,
      });
      if (response?.status === 'success') {
        console.log('Fetched product reviews:', response);
        setReviews(response.data.reviews);
        setRatingSummary(response.data.rating_summary);
      }
    } catch (err) {
      console.error('Error fetching product reviews:', err);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId]);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
      <div className="bg-white w-[90%] max-w-5xl rounded-lg overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center px-5 py-3 border-b">
          <div className="flex flex-row items-baseline gap-2">
            <h2 className="text-lg font-semibold">Đánh giá sản phẩm</h2>
            <p className="text-xs text-gray-500">{productName}</p>
          </div>

          <button
            onClick={onClose}
            className="text-xl text-gray-500 hover:text-red-500 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* BODY */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* LEFT – STAT */}
          <div className="md:col-span-1 space-y-4">
            <div className="border rounded p-4">
              <p className="text-gray-500">Điểm trung bình</p>
              <p className="text-3xl font-bold text-orange-500">
                {ratingSummary?.average || 0} ★
              </p>
            </div>

            <div className="border rounded p-4">
              <RatingDistributionChart ratingSummary={ratingSummary} />
            </div>
          </div>

          {/* RIGHT – REVIEW LIST */}
          <div className="md:col-span-2 space-y-4 max-h-[420px] overflow-y-auto pr-2">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="border rounded p-3 space-y-2 text-[0.65rem]"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={
                      review.user_id?.avatar?.image_url || '/avatar-default.png'
                    }
                    className="w-9 h-9 rounded-full object-cover"
                  />
                  <div className="flex-1 ">
                    <div className="flex flex-row gap-2">
                      {' '}
                      <p className="font-medium text-[0.7rem]">
                        {review.user_id.full_name}
                      </p>
                      <p className="text-gray-500">
                        {new Date(review.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className="text-orange-500 font-semibold">
                    {review.rating} ★
                  </span>
                </div>

                {/* COMMENT – cắt ... */}
                <p className="text-gray-700 text-left line-clamp-2">
                  {review.comment}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductReviewModal;
