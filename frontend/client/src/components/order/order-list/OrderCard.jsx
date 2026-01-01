import { useState } from 'react';
// React Router
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
// Utils
import { FormatPrice } from '../../../utils';
// Services
import OrderService from '../../../services/order.service';
import ReviewService from '../../../services/review.service.js';

// Components
import CancelReasonModal from '../../ui/modal/CancelReasonModal.jsx';
import ReviewModal from '../../ui/modal/ReviewModal.jsx';
import RefundModal from '../../ui/modal/RefundModal.jsx';
// Icons
import { FaCheckCircle, FaTruck, FaShoppingCart, FaBox } from 'react-icons/fa';
import { MdCancel } from 'react-icons/md';

const OrderCard = ({ item, onSuccess }) => {
  const [isOpenCancelModal, setIsOpenCancelModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isOpenReviewModal, setIsOpenReviewModal] = useState(false);
  const [isOpenRefundModal, setIsOpenRefundModal] = useState(false);
  const orderId = item._id;

  const handleCancelOrder = async (reason) => {
    setLoading(true);
    try {
      const orderService = new OrderService();
      const response = await orderService.updateOrderStatus(
        orderId,
        'cancelled',
        reason
      );
      if (response.status === 'success') {
        setIsOpenCancelModal(false);
        toast.success('Hủy đơn hàng thành công');
        onSuccess();
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Hủy đơn hàng thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (status) => {
    setLoading(true);
    try {
      const orderService = new OrderService();
      const response = await orderService.updateOrderStatus(orderId, status);
      if (response.status === 'success') {
        toast.success('Cập nhật trạng thái đơn hàng thành công');
        onSuccess();
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Cập nhật trạng thái đơn hàng thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (reviewList) => {
    try {
      setLoading(true);
      const reviewService = new ReviewService();

      for (const review of reviewList) {
        const response = await reviewService.reviewProducts(
          'Product',
          review.target_id,
          review.comment,
          review.rating,
          orderId // gắn orderId để trace về đơn hàng
        );

        if (response.status !== 'success') {
          toast.error(`Đánh giá sản phẩm thất bại`);
          return;
        }
      }

      toast.success('Gửi đánh giá thành công!');
      setIsOpenReviewModal(false);
      onSuccess(); // reload danh sách đơn hàng
    } catch (error) {
      console.error(error);
      toast.error('Gửi đánh giá thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="order-card sm:w-md md:w-lg lg:w-xl bg-white border border-gray-200 rounded-lg shadow-sm px-3 py-2 mt-2">
        <div className="card-header flex items-center justify-between px-1 mb-2">
          <span className="font-semibold text-sm flex items-center gap-2">
            <span className="text-[0.7rem]"> Mã đơn hàng: {item._id}</span>
          </span>
          <span className=" uppercase text-[0.7rem] flex items-center gap-2 font-semibold">
            {item.status === 'processing' && (
              <div className="flex flex-row gap-1 justify-between items-baseline text-amber-500">
                <FaShoppingCart className="" />
                Đang xử lý
              </div>
            )}
            {item.status === 'paid' && (
              <div className="flex flex-row gap-1 justify-between items-baseline text-amber-500">
                <FaShoppingCart className="" />
                Đã được xác nhận thanh toán
              </div>
            )}
            {item.status === 'shipping' && (
              <div className="flex flex-row gap-1 justify-between items-baseline text-orange-500">
                <FaTruck className="" />
                Đang giao hàng
              </div>
            )}
            {item.status === 'delivered' && (
              <div className="flex flex-row gap-1 justify-between items-baseline text-green-500">
                <FaCheckCircle className="" />
                Giao hàng thành công
              </div>
            )}
            {item.status === 'completed' && (
              <div className="flex flex-row gap-1 justify-between items-baseline">
                Đơn hàng hoàn thành
              </div>
            )}
            {item.status === 'cancelled' && (
              <div className="flex flex-row gap-1 justify-between items-baseline text-red-500">
                <MdCancel className="" />
                Đơn hàng đã hủy
              </div>
            )}
            {item.status === 'returned' && (
              <div className="flex flex-row gap-1 justify-between items-baseline text-gray-400">
                <FaBox className="" />
                Trả hàng hoàn tiền
              </div>
            )}
          </span>
        </div>
        <Link to={`/user/order/${item._id}`} aria-label="view order details">
          <div className="card-body flex flex-col md:flex-row items-between justify-between px-3 py-2 bg-gray-50 border-1 rounded-xs">
            <div className="product-image w-18 h-18 flex-shrink-0 mr-4">
              <img
                src={item?.order_details[0]?.image?.image_url}
                alt="Product"
                className="w-full h-full object-cover rounded"
              />
            </div>
            <div className="flex flex-grow justify-around items-start flex-col mt-4 md:mt-0 text-xs">
              <p className="">{item?.order_details[0]?.product_id?.name}</p>
              <p className="text-gray-600 flex items-end text-[0.7rem] pb-2 ">
                Số lượng: {item?.order_details[0]?.quantity}
              </p>
            </div>
            <div className="flex text-center items-center justify-center mt-4 md:mt-0">
              {item?.order_details[0]?.discount_price > 0 ? (
                <div className="">
                  <div className="text-gray-400 line-through text-xs">
                    {FormatPrice(item?.order_details[0]?.base_price)}
                  </div>
                  <div className="text-red-500 text-xs">
                    {FormatPrice(item?.order_details[0]?.discount_price)}
                  </div>
                </div>
              ) : (
                <div className="text-red-500 text-xs">
                  {FormatPrice(item?.order_details[0]?.base_price)}
                </div>
              )}
              {item?.order_details[0]?.discount_price > 0 && (
                <p className="text-red-500 font-bold mt-2 text-right text-sm">
                  {FormatPrice(item?.order_details[0]?.discount_price)}
                </p>
              )}
            </div>
          </div>
        </Link>
        <div className="card-footer px-3 py-2 flex flex-row justify-between items-center">
          <div className="order-total text-xs flex flex-row  items-baseline justify-end">
            Thành tiền:{' '}
            <p className="text-red-500 text-right text-[1rem] ml-2 font-semibold">
              {FormatPrice(item?.total_amount)}
            </p>
          </div>
          <div className="flex justify-end pt-2 gap-2">
            {/* If order type is 1,2,3, enable the Cancel button */}
            {item.status === 'processing' && (
              <button
                onClick={() => setIsOpenCancelModal(true)}
                className="w-24 h-6 text-[0.65rem] px-2 py-1 cursor-pointer rounded-xs bg-red-500 text-white  hover:bg-red-600 "
              >
                Hủy đơn hàng
              </button>
            )}
            {item.status === 'delivered' && (
              <div>
                <button
                  onClick={() => setIsOpenRefundModal(true)}
                  className={`w-fit h-6 text-[0.6rem] px-2 py-1 cursor-pointer rounded-xs bg-gray-200  hover:bg-gray-300`}
                >
                  Trả hàng hoàn tiền
                </button>
                <button
                  onClick={() => handleUpdateStatus('completed')}
                  className="ml-2 w-fit h-6 text-[0.65rem] px-2 py-1 cursor-pointer rounded-xs bg-green-500 text-white  hover:bg-green-600"
                >
                  Xác nhận đã nhận hàng
                </button>
              </div>
            )}
            {/* if order type is 9, show Detail Cancel button */}
            {item.status === 'cancelled' && (
              <Link to={`/user/order/${item._id}`}>
                <button className="w-30 h-6 text-[0.65rem] px-2 py-1 cursor-pointer rounded-xs bg-gray-200 hover:bg-gray-300">
                  Chi tiết hủy đơn
                </button>
              </Link>
            )}
            {/* if status is completed and completed_at is less than 7 days, show review button */}

            {item.status === 'completed' && (
              <button
                onClick={() => setIsOpenReviewModal(true)}
                className="w-24 h-6 text-[0.65rem] px-2 py-1 cursor-pointer rounded-xs bg-green-500 text-white hover:bg-green-600"
              >
                Viết đánh giá
              </button>
            )}
            {item.status === 'returned' && (
              <Link to={`/user/order/${item._id}`}>
                <button className="w-30 h-6 text-[0.65rem] px-2 py-1 cursor-pointer rounded-xs bg-gray-200 hover:bg-gray-300">
                  Chi tiết trả hàng
                </button>
              </Link>
            )}
          </div>
        </div>
      </div>
      {isOpenCancelModal && (
        <CancelReasonModal
          onClose={() => setIsOpenCancelModal(false)}
          onSubmit={handleCancelOrder}
        />
      )}
      {isOpenReviewModal && (
        <ReviewModal
          items={item.order_details}
          orderId={item._id}
          userId={item.user_id}
          sellerName={
            item?.supplier?.display_name
              ? item?.supplier?.display_name
              : item?.supplier?.store_name
          }
          onSubmit={handleReview}
          onClose={() => setIsOpenReviewModal(false)}
        />
      )}
      {isOpenRefundModal && (
        <RefundModal
          item={item}
          onClose={() => setIsOpenRefundModal(false)}
          onSuccess={onSuccess}
        />
      )}
    </div>
  );
};
export default OrderCard;
