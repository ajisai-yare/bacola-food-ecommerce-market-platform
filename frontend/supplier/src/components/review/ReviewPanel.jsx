import React, { useState, useEffect } from 'react';
import { FormatDatetime } from '../../utils';
// Services
import ReviewService from '../../services/review.service.js';
// Icons
import { BsThreeDots } from 'react-icons/bs';
import { IoIosArrowForward } from 'react-icons/io';

const ReviewPanel = ({ review, onClose, onSuccess, onOpenModal }) => {
  const [loading, setLoading] = useState(false);
  const [isOpenOptions, setIsOpenOptions] = useState(false);
  const [currentStatus, setCurrentStatus] = useState('');

  useEffect(() => {
    if (review?.status) {
      setCurrentStatus(review.status);
    }
  }, [review]);

  const handleUpdateStatus = async (newStatus) => {
    if (
      newStatus === 'banned' &&
      !window.confirm('Bạn có chắc chắn muốn ẩn / khoá đánh giá này?')
    ) {
      return;
    }

    try {
      setLoading(true);
      const reviewService = new ReviewService();
      const response = await reviewService.updateReviewStatus(
        'Product',
        review.product._id,
        review._id,
        newStatus
      );

      if (response?.status === 'success') {
        setCurrentStatus(newStatus);
        onSuccess?.();
      }
    } catch (err) {
      console.error('Update review status error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setIsOpenOptions(false);
    onClose?.();
  };

  if (!review) return null;

  return (
    <div className="text-[0.65rem] border rounded-xs bg-gray-50 sticky top-[64px] px-2">
      {/* OPTIONS */}
      <div className="flex justify-end py-2">
        <button
          onClick={() => setIsOpenOptions(!isOpenOptions)}
          className="p-1 hover:bg-gray-200 rounded-xs cursor-pointer relative"
        >
          <BsThreeDots size={14} />
        </button>

        {isOpenOptions && (
          <div className="absolute right-4 top-6 bg-white border border-gray-200 rounded-xs shadow-md z-10">
            <button
              className="px-3 py-1 hover:bg-gray-100 text-left w-full"
              onClick={handleReset}
            >
              Làm mới
            </button>
          </div>
        )}
      </div>

      {/* REVIEW INFO */}
      <div className="font-semibold text-gray-700 mb-2">
        Thông tin đánh giá #{review._id}
      </div>

      {/* USER */}
      <div className="border border-gray-200 rounded-xs p-2 mb-2">
        <div className="font-semibold text-gray-700 mb-1">Người đánh giá</div>
        <div className="flex items-center gap-2">
          <img
            src={review.user?.avatar?.image_url || '/avatar-default.png'}
            alt="avatar"
            className="w-6 h-6 rounded-full object-cover"
          />
          <span>{review.user?.full_name}</span>
        </div>
      </div>

      {/* PRODUCT */}
      <div className="border border-gray-200 rounded-xs p-2 mb-2">
        <div className="font-semibold text-gray-700 mb-1">Sản phẩm</div>
        <div className="flex items-center gap-2">
          <img
            src={review.product_image?.image_url}
            alt=""
            className="w-10 h-10 rounded object-cover"
          />
          <div className="flex flex-col">
            <span className="font-medium">{review.product?.name}</span>
            <span className="text-[0.6rem] text-gray-400">
              ID: {review.product?._id}
            </span>
          </div>
        </div>

        <div
          className="flex items-center gap-1 mt-1 text-orange-600 cursor-pointer hover:underline"
          onClick={onOpenModal}
        >
          <span>Xem tất cả đánh giá của sản phẩm</span>
          <IoIosArrowForward />
        </div>
      </div>

      {/* REVIEW CONTENT */}
      <div className="border border-gray-200 rounded-xs p-2 mb-2">
        <div className="font-semibold text-gray-700 mb-1">Nội dung</div>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`text-[0.75rem] ${
                i <= review.rating ? 'text-yellow-400' : 'text-gray-300'
              }`}
            >
              ★
            </span>
          ))}
        </div>

        <div className="text-gray-700">{review.comment}</div>

        <div className="text-gray-400 mt-1">
          {FormatDatetime(review.created_at)}
        </div>
      </div>

      {/* STATUS */}
      <div className="border border-gray-200 rounded-xs p-2 mb-2">
        <div className="flex justify-between">
          <span>Trạng thái:</span>
          <span
            className={`font-semibold ${
              currentStatus === 'active' ? 'text-green-600' : 'text-red-500'
            }`}
          >
            {currentStatus === 'active' ? 'Hiển thị' : 'Đã ẩn'}
          </span>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="flex justify-end gap-2 mb-3">
        {currentStatus === 'active' ? (
          <button
            onClick={() => handleUpdateStatus('banned')}
            disabled={loading}
            className={`cursor-pointer px-4 py-2 bg-orange-500 text-white rounded-xs hover:bg-orange-600
            ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            Ẩn đánh giá
          </button>
        ) : (
          <button
            onClick={() => handleUpdateStatus('active')}
            disabled={loading}
            className={`px-4 py-2 bg-orange-600 text-white rounded-xs hover:bg-orange-700
            ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            Khôi phục đánh giá
          </button>
        )}
      </div>
    </div>
  );
};

export default ReviewPanel;
