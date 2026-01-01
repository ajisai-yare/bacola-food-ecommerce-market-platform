import { useState } from 'react';
import { toast } from 'react-toastify';
import { FormatPrice } from '../../../utils';
// Services
import RefundService from '../../../services/refund.service.js';

const STATUS_TEXT = {
  pending: 'Chờ xử lý',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
  refunded: 'Đã hoàn tiền',
};

const FAULT_TEXT = {
  user: 'Lỗi người mua',
  seller: 'Lỗi người bán',
  delivery: 'Lỗi vận chuyển',
  platform: 'Lỗi sàn',
  force_majeure: 'Bất khả kháng',
};

const REASON_TEXT = {
  // seller fault
  product_defect: 'Sản phẩm bị lỗi / hư hỏng',
  wrong_product: 'Giao sai sản phẩm',
  not_as_described: 'Không đúng mô tả',
  missing_item: 'Giao thiếu sản phẩm / phụ kiện',
  poor_packaging: 'Đóng gói kém',

  // buyer fault
  change_mind: 'Thay đổi ý định mua',
  ordered_wrong: 'Đặt nhầm sản phẩm',
  refuse_receive: 'Từ chối nhận hàng',
  no_contact: 'Không liên hệ được người nhận',

  // delivery / platform
  lost_in_transit: 'Thất lạc trong quá trình vận chuyển',
  damaged_by_carrier: 'Hư hỏng do vận chuyển',
  system_error: 'Lỗi hệ thống',
  payment_error: 'Lỗi thanh toán',

  // force majeure
  force_majeure: 'Sự cố bất khả kháng',
};

const DetailRefundModal = ({ order, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const handleUpdateStatus = async (status) => {
    setLoading(true);
    try {
      const refundService = new RefundService();
      const res = await refundService.updateRefundStatus(
        order?.refund?._id,
        status
      );
      if (res.status === 'success') {
        toast.success('Cập nhật trạng thái thành công');
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error('Cập nhật trạng thái thất bại');
      console.error('Error updating refund status:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-2">
      <div className="bg-white w-5xl rounded-xs shadow-xl overflow-hidden text-[0.65rem]">
        {/* Header */}
        <div className="flex justify-between items-center px-4 py-2">
          <div className="flex items-baseline justify-start gap-4">
            <h2 className="text-lg font-semibold">
              Chi tiết yêu cầu hoàn tiền
            </h2>
            <div>
              Bạn sẽ không mất phí sàn khi hoàn tiền. Hãy cung cấp dịch vụ tốt
              nhất có thể cho khách hàng
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 font-semibold cursor-pointer hover:text-black"
          >
            ✕
          </button>
        </div>
        <div className="flex flex-row">
          <div className="flex-1 flex-col border-r border-t">
            {/* Order Details */}
            <div className="px-4 py-3 flex flex-col gap-1 border-b">
              <div className="font-semibold text-sm mb-2 text-left">
                Thông tin đơn hàng
              </div>
              <InfoRow label="Mã đơn hàng" value={order?._id} />
              <InfoRow
                label="Ngày đặt hàng"
                value={new Date(order?.order_date).toLocaleDateString()}
              />
              <InfoRow
                label="Trang thái đơn hàng"
                value={`Trả hàng hoàn tiền`}
              />
            </div>
            {/* Product Details */}
            <div className="px-4 py-3 flex flex-col gap-1">
              <div className="text-sm mb-2 text-left flex flex-row gap-1 items-baseline">
                <div className="font-semibold ">Thông tin sản phẩm</div>
                <div className="text-gray-500 text-[0.65rem]">
                  ({order?.order_details?.length} sản phẩm)
                </div>
              </div>
              <div
                className={`${order?.order_details.length > 3 ? 'overflow-y-scroll max-h-40' : ''}`}
              >
                {order?.order_details?.map((item, index) => (
                  <div key={index} className="flex flex-row items-center gap-2">
                    <img
                      src={
                        item?.product?.images.find((img) => img.is_main)
                          ?.image_url
                      }
                      alt={item?.product?.name}
                      className="w-16 h-16 object-cover border rounded-xs"
                    />
                    <div className="flex-1 text-left">
                      <div className="font-semibold">{item?.product?.name}</div>
                      <div>Số lượng: {item?.quantity}</div>
                      <div>
                        Giá:{' '}
                        {item?.discount > 0
                          ? FormatPrice(item?.discount)
                          : FormatPrice(item?.base_price)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Shipping Details */}
          <div className="flex-1 flex-col border-t">
            <div className="px-4 py-3 flex flex-col gap-1 border-b">
              <div className="font-semibold text-sm mb-2 text-left">
                Thông tin giao hàng
              </div>
              <InfoRow
                label="Người nhận"
                value={order?.shipping?.receiver_name}
              />
              <InfoRow label="Số điện thoại" value={order?.shipping?.phone} />
              <InfoRow label="Địa chỉ" value={order?.shipping?.address} />
            </div>
            {/* Refund Details */}
            <div className="px-4 py-3 space-y-2">
              <div className="font-semibold text-sm mb-2 text-left">
                Thông tin hoàn tiền
              </div>
              <div className="flex flex-col gap-1">
                <InfoRow label="Mã đơn hàng" value={order?.refund?.order_id} />
                <InfoRow
                  label="Số tiền hoàn"
                  value={
                    <span className="text-red-600 font-bold">
                      {FormatPrice(order?.refund?.refund_amount)}
                    </span>
                  }
                />
                <InfoRow
                  label="Trạng thái"
                  value={
                    <span className="font-semibold">
                      {STATUS_TEXT[order?.refund?.status]}
                    </span>
                  }
                />
                <InfoRow
                  label="Lý do hoàn tiền"
                  value={
                    REASON_TEXT[order?.refund?.reason] || order?.refund?.reason
                  }
                />
                <InfoRow label="Ghi chú" value={order?.refund?.note} />
                <InfoRow
                  label="Lỗi do"
                  value={FAULT_TEXT[order?.refund?.fault_type]}
                />
                <InfoRow
                  label="Phương thức hoàn"
                  value={
                    order?.refund?.refund_method === 'cash'
                      ? 'Tiền mặt'
                      : 'Chuyển khoản'
                  }
                />
                <InfoRow
                  label="Tình trạng sản phẩm"
                  value={order?.refund?.product_condition}
                />

                {order?.refund?.images?.length > 0 && (
                  <div className="flex-col">
                    <p className="font-semibold pl-2 text-left">
                      Hình ảnh minh chứng
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {order?.refund?.images.map((img, i) => (
                        <img
                          key={i}
                          src={img.image_url}
                          alt="refund"
                          className="w-8 h-8 object-cover border rounded-xs cursor-zoom-in"
                          onClick={() => setPreviewImage(img.image_url)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t px-4 py-3 flex justify-end gap-2">
          {order?.refund?.status === 'pending' ? (
            <>
              <button
                onClick={() => handleUpdateStatus('rejected')}
                disabled={loading}
                className="px-4 py-2 rounded-xs bg-gray-200 hover:bg-gray-300 cursor-pointer"
              >
                Từ chối yêu cầu
              </button>
              <button
                onClick={() => handleUpdateStatus('approved')}
                disabled={loading}
                className={`px-4 py-2 rounded-xs bg-orange-500 hover:bg-orange-600 text-white cursor-pointer
                  ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Duyệt yêu cầu hoàn tiền
              </button>
            </>
          ) : order?.refund?.status === 'approved' ? (
            <button
              onClick={() => handleUpdateStatus('refunded')}
              className={`px-4 py-2 rounded-xs bg-orange-500 hover:bg-orange-600 text-white cursor-pointer
                  ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Xác nhận đã hoàn tiền
            </button>
          ) : order?.refund?.status === 'rejected' ||
            order?.refund?.status === 'refunded' ? (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xs bg-gray-200 hover:bg-gray-300 cursor-pointer"
            >
              Đóng
            </button>
          ) : null}
        </div>
      </div>
      {previewImage && (
        <div
          className="fixed inset-0 z-[999] bg-black/80 flex items-center justify-center"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-[90vw] max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewImage}
              alt="Preview refund"
              className="max-w-full max-h-[90vh] object-contain rounded"
            />
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-3 -right-3 bg-white text-black w-8 h-8 rounded-full font-bold shadow hover:bg-gray-200"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const InfoRow = ({ label, value }) => (
  <div className="flex flex-row text-left pl-2">
    <span className="basis-1/3 font-semibold">{label}</span>
    <span className="basis-2/3">{value}</span>
  </div>
);

export default DetailRefundModal;
