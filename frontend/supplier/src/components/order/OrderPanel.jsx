import React, { useState, useEffect } from 'react';
import { FormatPrice, FormatDatetime } from '../../utils';
// Components
import OrderDeliveryModal from './OrderDeliveryModal.jsx';
// Services
import OrderService from '../../services/order.service';
// Icon
import { IoIosArrowForward } from 'react-icons/io';
import { BsThreeDots } from 'react-icons/bs';

const OrderPanel = ({ order, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [isOpenOptions, setIsOpenOptions] = useState(false);
  const [isOpenDeliveryModal, setIsOpenDeliveryModal] = useState(false);
  const [currentStatus, setCurrentStatus] = useState('');
  // Tính voucher và hoa hồng
  const voucherDiscount =
    order?.voucher?.discount_type === 'amount'
      ? order?.voucher?.discount_value
      : order?.voucher?.discount_type === 'percent' &&
          order?.subtotal * (order?.voucher?.discount_value / 100) <
            order?.voucher?.discount_max_value
        ? order?.subtotal * (order?.voucher?.discount_value / 100)
        : order?.voucher?.discount_type === 'percent' &&
            order?.subtotal * (order?.voucher?.discount_value / 100) >=
              order?.voucher?.discount_max_value
          ? order?.voucher?.discount_max_value
          : 0;

  const commissionFee = order?.total_amount * 0.07; // 7% hoa hồng

  const handleExportPDF = async () => {
    try {
      if (!order || !order._id) {
        alert('Đơn hàng không hợp lệ để xuất PDF.');
        return;
      }
      const orderService = new OrderService();
      const pdfBlob = await orderService.exportOrderPDF(order._id);
      const url = window.URL.createObjectURL(
        new Blob([pdfBlob], { type: 'application/pdf' })
      );
      window.open(url);
      setIsOpenOptions(false);
    } catch (error) {
      console.error('Error exporting PDF:', error);
    }
  };

  const handleReset = () => {
    setIsOpenOptions(false);
    onClose();
  };

  const handleUpdateStatus = (newStatus) => {
    try {
      if (
        newStatus === 'cancelled' &&
        !window.confirm('Bạn có chắc chắn muốn huỷ đơn hàng này?')
      ) {
        return;
      }
      setLoading(true);
      const orderService = new OrderService();
      let response;
      if (status === 'cancelled') {
        const cancel_reason = 'Hủy bởi người bán';
        response = orderService.updateOrder(
          order._id,
          newStatus,
          cancel_reason
        );
      } else {
        response = orderService.updateOrderStatus(order._id, newStatus);
      }
      if (response.status === 'success') {
        setCurrentStatus(newStatus);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating order status:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (order?.status) {
      setCurrentStatus(order.status);
    }
  }, [order]);

  return (
    <div className="text-[0.65rem] border rounded-xs bg-gray-50 sticky top-[64px] px-2">
      {/* Options */}
      <div className="flex justify-end py-2 gap-2">
        <button
          onClick={() => setIsOpenOptions(!isOpenOptions)}
          className="p-1 hover:bg-gray-200 rounded-xs cursor-pointer relative"
        >
          <BsThreeDots />
        </button>
        <button
          onClick={handleReset}
          className="p-1 hover:bg-gray-200 rounded-xs cursor-pointer relative"
        >
          x
        </button>
        {isOpenOptions && (
          <div className="absolute right-4 top-6 bg-white border border-gray-200 rounded-xs shadow-md z-10">
            <div className="flex flex-col">
              {order?.status !== 'processing' &&
                order?.status !== 'cancelled' && (
                  <button
                    className="px-4 py-2 hover:bg-gray-100 text-left w-full cursor-pointer"
                    onClick={() => handleExportPDF()}
                    disabled={!order || !order._id}
                  >
                    Xuất đơn hàng
                  </button>
                )}
            </div>
          </div>
        )}
      </div>

      {/* ORDER INFO */}
      <div className="font-semibold text-gray-700 mb-2 text-left">
        <span className="uppercase">Thông tin đơn hàng </span>{' '}
        {order && `#${order._id}`}
      </div>
      {/*ORDER SHIPPING INFO*/}
      <div className="border border-gray-200 rounded-xs p-2 my-2">
        <div className="font-semibold text-gray-700 mb-2 ">
          Thông tin vận chuyển
        </div>
        <div className="flex flex-col gap-1 text-left">
          <div className="flex justify-start">
            <span className="flex-1">Họ và tên:</span>
            <span className="flex-3">{order?.shipping?.receiver_name}</span>
          </div>
          <div className="flex justify-start">
            <span className="flex-1">Địa chỉ:</span>
            <span className="flex-3">{order?.shipping?.address}</span>
          </div>
          <div className="flex justify-start">
            <span className="flex-1">Số điện thoại:</span>
            <span className="flex-3">{order?.shipping?.phone}</span>
          </div>
        </div>
      </div>
      {/* ORDER PRODUCTS */}
      <div className="border border-gray-200 rounded-xs p-2 my-2">
        <div className="font-semibold text-gray-700 mb-2">Sản phẩm</div>
        {order?.order_details?.map((detail) => (
          <div
            key={detail._id}
            className="flex justify-between items-center border-b border-gray-200 py-1"
          >
            <span>{detail.product?.name}</span>
            <span>x {detail.quantity} </span>
          </div>
        ))}
      </div>
      {/* ORDER PRICE */}
      <div className="space-y-4">
        <div className="border border-gray-200 rounded-xs p-2">
          <div className="font-semibold text-gray-700 mb-2">
            Chi phí đơn hàng
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between">
              <span>Ngày tạo:</span>
              {order?.order_date && (
                <span>{FormatDatetime(order?.order_date)}</span>
              )}
            </div>
            <div className="flex justify-between">
              <span>Trạng thái:</span>
              {order && (
                <span>
                  {currentStatus === 'processing'
                    ? 'Đang xử lý'
                    : currentStatus === 'paid'
                      ? 'Đã xác nhận thanh toán'
                      : currentStatus === 'shipping'
                        ? 'Đang giao hàng'
                        : currentStatus === 'delivered'
                          ? 'Đã giao hàng'
                          : currentStatus === 'completed'
                            ? 'Hoàn thành'
                            : 'Đã huỷ'}
                </span>
              )}
            </div>
            <div className="flex justify-between">
              <span>Tổng cộng:</span>
              {order && <span>{FormatPrice(order?.subtotal)}</span>}
            </div>
            <div className="flex justify-between">
              <span>Voucher giảm:</span>
              {order && <span>{FormatPrice(voucherDiscount)}</span>}
            </div>
            <div className="flex justify-between">
              <span>Phí vận chuyển:</span>
              {order && <span>{FormatPrice(order?.shipping_fee)}</span>}
            </div>
            <div className="flex justify-between">
              <span>Người mua thành tiền:</span>
              {order && <span>{FormatPrice(order?.total_amount)}</span>}
            </div>
            <div className="flex justify-between">
              <span>Phí sàn (7%):</span>
              {order && <span>- {FormatPrice(commissionFee)}</span>}
            </div>
            <div className="flex justify-between font-semibold">
              <span>Doanh thu thực nhận:</span>
              {order && (
                <span>{FormatPrice(order?.total_amount - commissionFee)}</span>
              )}
            </div>
          </div>
        </div>

        {/* NEXT STATUS BUTTON */}
        {order && currentStatus === 'processing' ? (
          <div className="flex flex-row justify-end">
            <button
              onClick={() => handleUpdateStatus('cancelled')}
              className={`px-4 py-2 bg-gray-100 text-gray-800 rounded-xs hover:bg-gray-200 cursor-pointer gap-2
              ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={loading}
            >
              Hủy đơn hàng
            </button>

            <button
              onClick={() => handleUpdateStatus('paid')}
              className={`px-4 py-2 bg-orange-600 text-white rounded-xs hover:bg-orange-700 cursor-pointer
              ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={loading}
            >
              Xác nhận thanh toán COD
            </button>
          </div>
        ) : order && currentStatus === 'paid' ? (
          <div className="flex flex-row justify-end">
            <button
              onClick={() => handleUpdateStatus('shipping')}
              className={`px-4 py-2 bg-orange-600 text-white rounded-xs hover:bg-orange-700 cursor-pointer
              ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={loading}
            >
              Bắt đầu giao hàng
            </button>
          </div>
        ) : order && currentStatus === 'shipping' ? (
          <div className="flex flex-row justify-end">
            <button
              onClick={() => handleUpdateStatus('delivered')}
              className={`px-4 py-2 bg-orange-600 text-white rounded-xs hover:bg-orange-700 cursor-pointer
              ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={loading}
            >
              Đã giao hàng
            </button>
          </div>
        ) : null}
        {/*ORDER VOUCHER */}
        {order?.voucher && (
          <div className="border border-gray-200 rounded-xs p-2">
            <div className="font-semibold text-gray-700 mb-2">Mã giảm giá</div>
            <div>
              <div className="flex justify-between items-center">
                <div>{order.voucher.code}</div>
                <div> x 1</div>
              </div>
            </div>
          </div>
        )}

        {/*ORDER TRACKING */}
        {order && order._id && (
          <div className="border border-gray-200 rounded-xs p-2 flex flex-row justify-between items-center">
            <div className="font-semibold text-gray-700 mb-2">Vận chuyển</div>
            <div
              onClick={() => setIsOpenDeliveryModal(true)}
              className="flex items-center gap-1 hover:text-orange-400 cursor-pointer"
            >
              <span>Xem chi tiết</span>
              <IoIosArrowForward />
            </div>
          </div>
        )}
      </div>
      {/* DELIVERY MODAL */}
      {isOpenDeliveryModal && (
        <OrderDeliveryModal
          order={order}
          onClose={() => setIsOpenDeliveryModal(false)}
        />
      )}
    </div>
  );
};

export default OrderPanel;
