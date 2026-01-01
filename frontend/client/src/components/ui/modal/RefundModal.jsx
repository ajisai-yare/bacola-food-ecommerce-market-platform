// RefundModal.jsx
import { useState } from 'react';
import { toast } from 'react-toastify';
import { FormatPrice } from '../../../utils';

import RefundService from '../../../services/refund.service.js';

const RefundModal = ({ item, onClose, onSuccess }) => {
  const orderId = item?._id;
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');
  const [images, setImages] = useState([]);
  const [refundMethod, setRefundMethod] = useState('');
  const [productCondition, setProductCondition] = useState('');
  const [note, setNote] = useState('');
  const refundAmount = item?.total_amount || 0;

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const previews = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...previews]);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const beforeConfirm = () => {
    if (!reason.trim()) {
      alert('Vui lòng nhập lý do hoàn tiền.');
      return false;
    }
    if (!productCondition) {
      alert('Vui lòng chọn tình trạng sản phẩm.');
      return false;
    }
    if (!refundMethod) {
      alert('Vui lòng chọn phương thức hoàn tiền.');
      return false;
    }
    if (images.length < 1) {
      alert('Phải có ít nhất 1 hình ảnh minh chứng.');
      return false;
    }
    return true;
  };

  const handleRefund = async () => {
    if (!beforeConfirm()) return;
    setLoading(true);
    try {
      const form = new FormData();

      form.append('reason', reason);
      form.append('refund_method', refundMethod);
      form.append('product_condition', productCondition);
      form.append('refund_amount', refundAmount);
      form.append('note', note);

      images.forEach((image) => {
        form.append('images', image.file); // TÊN FIELD PHẢI LÀ "images"
      });

      const refundService = new RefundService();
      const response = await refundService.createRefund(orderId, form);

      if (response.status === 'success') {
        toast.success(
          'Yêu cầu hoàn tiền của bạn đã được gửi. Vui lòng chờ phản hồi từ bộ phận chăm sóc khách hàng.'
        );
        onSuccess();
      }
    } catch (error) {
      console.error('Error creating refund request:', error);
      toast.error('Tạo yêu cầu hoàn tiền thất bại');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-2 ${loading ? 'pointer-events-none' : ''}`}
    >
      <div className="bg-white p-2 w-lg rounded-xs shadow-xl overflow-hidden animate-in fade-in zoom-in text-[0.65rem]">
        <div className="p-2 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold">Yêu cầu hoàn tiền trả hàng</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-black cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="px-4 py-2 space-y-2 text-left">
          {/*Caution */}
          <div className="bg-yellow-100 border border-yellow-300 text-yellow-800 px-3 py-2 rounded-xs">
            <strong>Chú ý:</strong> Vui lòng cung cấp thông tin chính xác để quá
            trình hoàn tiền được xử lý nhanh chóng. Nếu có bất kỳ thắc mắc nào,
            vui lòng liên hệ với người hoặc bộ phận chăm sóc khách hàng.
          </div>
          <div className="flex flex-row">
            <label className="basis-1/3 font-semibold">Mã đơn hàng</label>
            <div className="basis-2/3 text-left">{item._id}</div>
          </div>
          <div className="flex flex-row">
            <label className="basis-1/3 font-semibold">Số tiền hoàn</label>
            <div className="basis-2/3 text-left text-red-600 font-bold">
              {FormatPrice(refundAmount)}
            </div>
          </div>

          <div className="flex flex-row">
            <label className="basis-1/3 font-semibold">
              Tình trạng sản phẩm
            </label>
            <select
              className="basis-2/3 mt-1 px-3 py-1 border border-gray-300 rounded-xs "
              value={productCondition}
              onChange={(e) => setProductCondition(e.target.value)}
            >
              <option value="">Chọn tình trạng</option>
              <option value="opened">Đã mở hộp</option>
              <option value="used">Đã sử dụng</option>
              <option value="unused">Chưa sử dụng</option>
              <option value="damaged">Hư hỏng</option>
            </select>
          </div>
          <div className="flex flex-row">
            <label className="basis-1/3 font-semibold">Lý do hoàn tiền</label>
            <select
              className="basis-2/3 mt-1 px-3 py-1 border border-gray-300 rounded-xs"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              <option value="">-- Chọn lý do --</option>

              <optgroup label="Lỗi người bán">
                <option value="product_defect">
                  Sản phẩm bị lỗi / hư hỏng
                </option>
                <option value="wrong_product">Giao sai sản phẩm</option>
                <option value="not_as_described">Không đúng mô tả</option>
                <option value="missing_item">Thiếu sản phẩm / phụ kiện</option>
                <option value="poor_packaging">Đóng gói kém</option>
              </optgroup>

              <optgroup label="Lỗi người mua">
                <option value="change_mind">Thay đổi ý định mua</option>
                <option value="ordered_wrong">Đặt nhầm sản phẩm</option>
                <option value="refuse_receive">Từ chối nhận hàng</option>
                <option value="no_contact">
                  Không liên hệ được người nhận
                </option>
              </optgroup>

              <optgroup label="Vận chuyển / hệ thống">
                <option value="lost_in_transit">
                  Thất lạc trong quá trình giao
                </option>
                <option value="damaged_by_carrier">
                  Hư hỏng do vận chuyển
                </option>
                <option value="system_error">Lỗi hệ thống</option>
                <option value="payment_error">Lỗi thanh toán</option>
              </optgroup>

              <optgroup label="Khác">
                <option value="force_majeure">Sự cố bất khả kháng</option>
              </optgroup>
            </select>
          </div>
          <div className="flex flex-row">
            <label className="basis-1/3 font-semibold">Ghi chú cụ thể</label>
            <textarea
              className="basis-2/3 mt-1 px-3 py-2 border border-gray-300 rounded-xs "
              rows="4"
              placeholder="Mô tả chi tiết lý do hoàn tiền..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            ></textarea>
          </div>

          <div className="flex flex-row">
            <label className="basis-1/3 font-semibold">
              Phương thức hoàn tiền
            </label>
            <select
              className="basis-2/3 mt-1 px-3 py-1 border border-gray-300 rounded-xs "
              value={refundMethod}
              onChange={(e) => setRefundMethod(e.target.value)}
            >
              <option value="">Chọn phương thức</option>
              <option value="cash">Tiền mặt</option>
              <option value="bank">Chuyển khoản ngân hàng</option>
            </select>
          </div>

          <div className="flex flex-row">
            <label className="basis-1/3 font-semibold">
              Hình ảnh minh chứng
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              className="basis-2/3 mt-1 cursor-pointer"
            />

            <div className="mt-2 grid grid-cols-3 gap-2">
              {images.map((img, i) => (
                <div key={i} className="relative">
                  <img
                    src={img.url}
                    alt="preview"
                    className="w-20 h-20 object-cover rounded-xs border"
                  />
                  <button
                    onClick={() => removeImage(i)}
                    className="absolute -top-1 -right-1 bg-black/50 text-white  rounded-full px-1"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-3 px-4 pb-3 border-t flex justify-end">
          <button
            onClick={handleRefund}
            disabled={!reason.trim()}
            className={`px-4 py-2 rounded-xs text-white  ${!beforeConfirm ? 'bg-gray-300 cursor-not-allowed' : loading ? 'bg-sky-600 cursor-wait' : 'bg-sky-500 hover:bg-sky-600 cursor-pointer'}`}
          >
            Gửi yêu cầu
          </button>
        </div>
      </div>
    </div>
  );
};

export default RefundModal;
