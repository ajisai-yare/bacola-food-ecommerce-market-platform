import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { FormatDatetime } from '../../utils';
// components
import ReviewModal from '../ui/modal/ReviewModal';
// icons
import { BsThreeDots } from 'react-icons/bs';

const ProductReview = ({ reviews, sellerName, onUpdate, onDelete }) => {
  const currentUser = useSelector((state) => state.auth.user);
  const [activeMenu, setActiveMenu] = useState(null);
  const [isOpenReviewModal, setIsOpenReviewModal] = useState(false);
  const [seletedReview, setSelectedReview] = useState([]);

  const handleDelete = (item) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đánh giá này?')) {
      return;
    }
    onDelete(item);
    setIsOpenReviewModal(false);
  };

  return (
    <div className="w-full bg-white">
      <h2 className="text-md text-left px-4 mb-2">ĐÁNH GIÁ SẢN PHẨM</h2>

      {/* Reviews */}
      <div className="mt-6 space-y-6">
        {reviews.length === 0 && (
          <p className="text-center text-gray-500">Chưa có đánh giá nào</p>
        )}

        {reviews.map((item) => (
          <div key={item._id} className="border-b pb-4 px-3 relative">
            {/* MENU ⋮ – chỉ hiện với review của chính mình */}
            {item.user._id === currentUser?._id && (
              <div className="absolute top-0 right-2">
                <button
                  onClick={() =>
                    setActiveMenu(activeMenu === item._id ? null : item._id)
                  }
                  className="text-gray-500 hover:text-gray-700  cursor-pointer"
                >
                  <BsThreeDots />
                </button>

                {activeMenu === item._id && (
                  <div className="absolute right-0 w-25 bg-white border shadow rounded text-[0.65rem] z-10">
                    <button
                      className="block px-3 py-2 hover:bg-gray-100 w-full text-left"
                      onClick={() => {
                        setActiveMenu(null);
                        setIsOpenReviewModal(true);
                        setSelectedReview([item]);
                      }}
                    >
                      Sửa đánh giá
                    </button>

                    <button
                      className="block px-3 py-2  hover:text-red-500 w-full text-left"
                      onClick={() => {
                        setActiveMenu(null);
                        handleDelete(item);
                      }}
                    >
                      Xóa đánh giá
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Avatar + info */}
            <div className="flex gap-3 justify-start items-center">
              <img
                src={item.user?.avatar?.image_url || '/default-avt.jpg'}
                className="w-10 h-10 rounded-full"
                alt="avatar"
              />
              <div className="text-left">
                <div className="text-xs">{item.user.full_name}</div>
                <div className="text-yellow-500 text-sm">
                  {'★'.repeat(item.rating)}
                  <span className="text-gray-300">
                    {'★'.repeat(5 - item.rating)}
                  </span>
                </div>
                <div className="text-[0.6rem] text-gray-400">
                  {FormatDatetime(item.created_at, 'DD/MM/YYYY')}
                </div>
              </div>
            </div>

            {/* Comment */}
            <p className="mt-2 text-xs text-gray-700 text-left">
              {item.comment}
            </p>
          </div>
        ))}
      </div>
      {/* Review Modal */}
      {isOpenReviewModal && (
        <ReviewModal
          items={seletedReview}
          sellerName={sellerName}
          onClose={() => {
            setIsOpenReviewModal(false);
            setSelectedReview(null);
          }}
          onSubmit={onUpdate}
        />
      )}
    </div>
  );
};

export default ProductReview;
