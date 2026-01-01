import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FormatPrice, FormatDatetime } from '../../utils';
import { toast } from 'react-toastify';
// Services
import OrderService from '../../services/order.service';
import ReviewService from '../../services/review.service';
// Components
import OrderStatusTimeline from '../../components/order/orderdetail/OrderStatusTimeline';
import OrderItemCard from '../../components/order/checkout/OrderItemCard';
import CancelReasonModal from '../../components/ui/modal/CancelReasonModal';
import RefundModal from '../../components/ui/modal/RefundModal';
import ReviewModal from '../../components/ui/modal/ReviewModal';
// Icons
import { FaArrowLeft } from 'react-icons/fa';
import { IoNotificationsCircleOutline } from 'react-icons/io5';
import {
  IoIosInformationCircleOutline,
  IoMdInformationCircleOutline,
} from 'react-icons/io';

const OrderDetailPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const orderId = location.pathname.split('/').pop();
  const [loading, setLoading] = useState(false);
  const [isOpenCancelModal, setIsOpenCancelModal] = useState(false);
  const [isOpenRefundModal, setIsOpenRefundModal] = useState(false);
  const [isOpenReviewModal, setIsOpenReviewModal] = useState(false);
  const [item, setItem] = useState(null);

  const convertProductCondition = (condition) => {
    switch (condition) {
      case 'unused':
        return 'Chưa sử dụng';
      case 'opened':
        return 'Đã mở hộp';
      case 'used':
        return 'Đã sử dụng';
      case 'damaged':
        return 'Hàng hóa bị hư hỏng';
      default:
        return 'Không rõ';
    }
  };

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
        navigate('/user/order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Hủy đơn hàng thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReceipt = async () => {
    setLoading(true);
    try {
      const orderService = new OrderService();
      const response = await orderService.updateOrderStatus(
        orderId,
        'completed'
      );
      if (response.status === 'success') {
        toast.success('Xác nhận đã nhận hàng thành công');
        fetchItem();
      }
    } catch (error) {
      console.error('Error confirming receipt:', error);
      toast.error('Xác nhận đã nhận hàng thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (reviewData) => {
    setLoading(true);
    try {
      const reviewService = new ReviewService();
      const response = await reviewService.reviewProducts(
        'Product',
        reviewData.target_id,
        reviewData.comment,
        reviewData.rating,
        orderId
      );
      if (response.status === 'success') {
        toast.success('Đánh giá sản phẩm thành công');
      }
    } catch (error) {
      console.error('Error submitting reviews:', error);
      toast.error('Đánh giá sản phẩm thất bại');
    } finally {
      setLoading(false);
    }
  };

  const fetchItem = async () => {
    setLoading(true);
    try {
      const orderService = new OrderService();
      const response = await orderService.getOrderById(orderId);
      console.log('Order details response:', response);
      if (response.status === 'success') {
        setItem(response.data?.order);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.error('Error fetching order details:', error);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [orderId]);

  return (
    <div className="flex flex-row md:gap-4 bg-gray-50 px-20">
      <div className="w-2xl h-fit mx-auto bg-white pt-2 my-2 flex flex-col items-center border border-gray-100">
        <div className="w-full">
          {/* Back link and order status */}
          <div className="text-[0.6rem] flex flex-row justify-between items-center border-b">
            <Link
              to="/user/order"
              className="font-medium  text-gray-500 mb-2 pl-6"
            >
              <FaArrowLeft className="inline-block mr-2" />
              TRỞ LẠI
            </Link>
            <div className="flex flex-row gap-2 pr-6 mb-2 items-center">
              <div className="">MÃ ĐƠN HÀNG: {item?._id}</div>
              {item?.status === 'completed' && (
                <div className="text-gray-600 border-l-1 pl-2">
                  Đơn hàng đã hoàn thành
                </div>
              )}
              <div>
                <IoMdInformationCircleOutline
                  title={
                    item?.status === 'completed'
                      ? 'Hoàn thành: ' + FormatDatetime(item?.completed_at)
                      : 'Đặt hàng: ' + FormatDatetime(item?.order_date)
                  }
                  className="text-sky-500 text-sm cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div
            className={`flex justify-center items-center p-4 w-full ${item?.status === 'cancelled' || item?.status === 'returned' ? 'bg-orange-50' : ''} `}
          >
            {item?.status !== 'cancelled' && !item?.cancelled_at && (
              <OrderStatusTimeline item={item} />
            )}
            {item?.status === 'cancelled' && item?.cancelled_at && (
              <div className="text-red-500 text-left text-sm w-full px-3">
                Đã hủy đơn hàng
                <div className="mt-1 text-[0.55rem] text-gray-400">
                  {item?.cancelled_at && FormatDatetime(item?.cancelled_at)}
                </div>
              </div>
            )}
          </div>

          {item?.status === 'returned' && item?.returned_at && (
            <div className="text-left text-xs w-full px-12 bg-orange-50 pb-4">
              Vui lòng chờ bộ phận chăm sóc khách hàng liên hệ và xử lý yêu cầu
              của bạn sớm nhất.
            </div>
          )}

          {/* Status updated button */}
          {/* Status updated button */}
          {item?.status !== 'cancelled' && item?.status !== 'returned' && (
            <div className="w-full flex flex-row justify-center items-center">
              {item?.status !== 'cancelled' && (
                <div className=" text-[0.7rem] flex flex-col gap-4 mb-6">
                  {/* processing → cho phép hủy */}
                  {item?.status === 'processing' && (
                    <button
                      onClick={() => setIsOpenCancelModal(true)}
                      className={`w-lg bg-red-500 text-white py-2 rounded-xs hover:bg-red-600 cursor-pointer ${
                        loading ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                      disabled={loading}
                    >
                      {loading ? (
                        <span className="loading loading-dots loading-sm"></span>
                      ) : (
                        'Hủy đơn hàng'
                      )}
                    </button>
                  )}

                  {/* paid → đã xác nhận thanh toán */}
                  {item?.status === 'paid' && item?.paid_at && (
                    <button className="w-lg bg-green-500 text-white py-2 rounded-xs hover:bg-green-600">
                      Đơn hàng đã được xác nhận thanh toán
                    </button>
                  )}

                  {/* shipping → đang giao hàng */}
                  {item?.status === 'shipping' && item?.shipping_at && (
                    <button className="w-lg bg-sky-500 text-white py-2 rounded-xs hover:bg-sky-600">
                      Đơn hàng đang vận chuyển
                    </button>
                  )}

                  {/* delivered → Đánh giá và Trả hàng/Hoàn tiền */}
                  {item?.status === 'delivered' && item?.delivered_at && (
                    <div className="flex flex-col gap-3">
                      <button
                        onClick={handleConfirmReceipt}
                        className="w-lg bg-green-500 text-white py-2 rounded-xs hover:bg-green-600 cursor-pointer"
                      >
                        Xác nhận đã nhận hàng
                      </button>

                      <button
                        onClick={() => setIsOpenRefundModal(true)}
                        className="w-lg bg-gray-300 py-2 rounded-xs hover:bg-gray-400 cursor-pointer"
                      >
                        Trả hàng / Hoàn tiền
                      </button>
                    </div>
                  )}

                  {/* completed → cảm ơn */}
                  {item?.status === 'completed' && item?.completed_at && (
                    <div className="w-2xl h-30 bg-orange-100 text-gray-600 rounded-xs text-center flex flex-row justify-between items-start gap-2 p-5">
                      <div>Cảm ơn bạn đã mua hàng!</div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => setIsOpenReviewModal(true)}
                          className="bg-green-500 text-white px-3 py-2 rounded-xs hover:bg-green-600 cursor-pointer"
                        >
                          Đánh giá sản phẩm
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Shipping info */}
          <div className="py-3 text-[0.7rem] text-left border-y mb-2">
            <h3 className="mb-2 px-6 text-xs uppercase font-semibold">
              Thông tin Nhận Hàng
            </h3>
            <div className="px-6 flex flex-col gap-1">
              <div className="flex flex-row gap-2">
                <p className="w-25">Người nhận hàng:</p>
                <p className="">{item?.shipping_id?.receiver_name}</p>
              </div>
              <div className="flex flex-row gap-2">
                <p className="w-25">Số điện thoại:</p>
                <p className="">{item?.shipping_id?.phone}</p>
              </div>
              <div className="flex flex-row gap-2">
                <p className="w-25">Địa chỉ nhận hàng:</p>
                <p className="">{item?.shipping_id?.address}</p>
              </div>
            </div>
          </div>

          {/* Product */}
          <div className="flex flex-col gap-2">
            {item?.orderDetails?.length > 0 &&
              item?.orderDetails.map((orderDetail) => (
                <div key={orderDetail._id} className="px-5">
                  <OrderItemCard
                    sellerName={
                      item?.supplier_id?.display_name
                        ? item?.supplier_id?.display_name
                        : item?.supplier_id?.store_name
                    }
                    item={orderDetail}
                    isCheckout={false}
                  />
                </div>
              ))}
          </div>

          {/* Price summary */}
          {/* Cancelled reason */}
          {item?.status !== 'cancelled' && item?.status !== 'returned' && (
            <div className="text-[0.55rem]">
              <div className="flex justify-between items-center">
                <span className="text-right border-t border-r w-3/4 pr-3 py-2 text-gray-500">
                  Tổng tiền hàng
                </span>
                <span className="pr-3 py-2 w-1/4 text-right border-t">
                  {FormatPrice(item?.subtotal || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-right border-t border-r w-3/4 pr-3 py-2 text-gray-500">
                  Phí vận chuyển
                  <IoIosInformationCircleOutline
                    title="Miễn phí vận chuyển cho đơn hàng từ 500.000đ"
                    className="inline-block ml-1 text-xs text-gray-400"
                  />
                </span>
                <span className="pr-3 py-2 w-1/4 text-right border-t">
                  {FormatPrice(item?.shipping_fee || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-right border-t border-r w-3/4 pr-3 py-2 text-gray-500">
                  Giảm từ voucher
                </span>
                <span className="pr-3 py-2 w-1/4 text-right border-t">
                  {FormatPrice(item?.discount || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-right border-y border-r w-3/4 pr-3 py-2 text-gray-500">
                  Thành tiền
                </span>
                <span className="pr-3 py-2 w-1/4 text-right border-y font-semibold text-red-600 ">
                  {FormatPrice(item?.total_amount || 0)}
                </span>
              </div>
            </div>
          )}

          {/* Cancelled reason */}
          {(item?.status === 'cancelled' || item?.status === 'returned') && (
            <div className="text-[0.55rem]">
              <div className="flex justify-between items-center">
                <span className="text-right border-t border-r w-3/4 pr-3 py-2 text-gray-500">
                  Yêu cầu bởi
                </span>
                <span className="pr-3 py-2 w-1/4 text-right border-t">
                  {item?.user_id?.role === 'supplier '
                    ? 'Người bán'
                    : item?.user_id?.role === 'admin'
                      ? 'Quản trị viên'
                      : 'Người mua'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-right border-y border-r w-3/4 pr-3 py-2 text-gray-500">
                  Phương thức thanh toán
                </span>
                <span className="pr-3 py-2 w-1/4 text-right border-y">
                  {item?.payment_id?.method === 'cod'
                    ? 'COD'
                    : 'Chuyển khoản trực tuyến'}
                </span>
              </div>
              {item?.refund_id && (
                <div className="flex justify-between items-center">
                  <span className="text-right border-t border-r w-3/4 pr-3 py-2 text-gray-500">
                    Trạng thái sản phẩm
                  </span>
                  <span className="pr-3 py-2 w-1/4 text-right border-t">
                    {convertProductCondition(item?.refund_id.product_condition)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-right border-t border-r w-3/4 pr-3 py-2 text-gray-500">
                  Lý do
                </span>
                <span className="pr-3 py-2 w-1/4 text-right border-t">
                  {item?.cancel_reason || item?.refund_id?.reason}
                </span>
              </div>
            </div>
          )}

          {/* Payment notification */}
          {item?.status !== 'cancelled' && item?.status !== 'returned' ? (
            <div
              className={`text-left p-3 text-[0.6rem] ${
                item?.payment_id?.method === 'cod' &&
                item?.payment_id?.status === 'pending'
                  ? 'border border-orange-100 text-gray-500'
                  : 'bg-green-100 text-green-800 border border-green-200'
              }`}
            >
              <IoNotificationsCircleOutline
                className={`inline-block mr-1 text-xs ${
                  item?.payment_id?.method === 'cod' &&
                  item?.payment_id?.status === 'pending'
                    ? 'text-orange-400'
                    : 'text-green-800'
                }`}
              />
              {item?.payment_id?.method === 'cod' &&
              item?.payment_id?.status === 'pending' ? (
                <span>
                  Vui lòng thanh toán
                  <span className="text-red-500">
                    {' '}
                    {FormatPrice(item?.total_amount || 0)}{' '}
                  </span>
                  khi nhận hàng.
                </span>
              ) : (
                'Đơn hàng của bạn đã được thanh toán thành công'
              )}
            </div>
          ) : null}

          {/*Payment method */}
          {item?.status !== 'cancelled' && item?.status !== 'returned' ? (
            <div className="flex justify-between items-center text-[0.55rem]">
              <span className="text-right border-y border-r w-3/4 pr-3 py-2 text-gray-500">
                Phương thức thanh toán
              </span>
              <span className="pr-3 py-2 w-1/4 text-right border-y">
                {item?.payment_id?.method === 'cod'
                  ? 'Thanh toán khi nhận hàng'
                  : 'Đã thanh toán trực tuyến'}
              </span>
            </div>
          ) : null}

          {item?.refund_id && (
            <div className="flex justify-between items-center text-[0.55rem]">
              <span className="text-right border-y border-r w-3/4 pr-3 py-2 text-gray-500">
                Phương thức hoàn tiền
              </span>
              <span className="pr-3 py-2 w-1/4 text-right border-y">
                {item?.refund_id?.refund_method === 'cash'
                  ? 'Tiền mặt'
                  : 'Chuyển khoản ngân hàng'}
              </span>
            </div>
          )}
        </div>
      </div>
      {isOpenCancelModal && (
        <CancelReasonModal
          open={isOpenCancelModal}
          onClose={() => setIsOpenCancelModal(false)}
          onSubmit={handleCancelOrder}
        />
      )}
      {isOpenReviewModal && (
        <ReviewModal
          items={item?.orderDetails}
          sellerName={item?.supplier_id?.display_name}
          onClose={() => setIsOpenReviewModal(false)}
          onSubmit={handleReview}
        />
      )}
      {isOpenRefundModal && (
        <RefundModal
          onClose={() => setIsOpenRefundModal(false)}
          onSuccess={() => fetchItem()}
          item={item}
        />
      )}
    </div>
  );
};

export default OrderDetailPage;
