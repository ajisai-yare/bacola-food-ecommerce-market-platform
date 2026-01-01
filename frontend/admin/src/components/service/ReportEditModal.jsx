import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FormatDatetimeInput } from '../../utils/index.js';
// Service
import ReportService from '../../services/report.service.js';

const ReportEditModal = ({ item, onSuccess, onClose }) => {
  const [loading, setLoading] = useState(false);

  /* ================= UPDATE ================= */
  const handleUpdate = async (newStatus, newProductStatus) => {
    if (
      newProductStatus === 'available' &&
      !window.confirm(
        'Báo cáo sẽ được đóng và sản phẩm sẽ vẫn hiển thị. Bạn có chắc chắn muốn tiếp tục?'
      )
    )
      return;

    if (
      newProductStatus === 'hidden' &&
      !window.confirm(
        'Báo cáo sẽ được đóng và sản phẩm sẽ bị ẩn khỏi người dùng. Bạn có chắc chắn muốn tiếp tục?'
      )
    )
      return;

    try {
      setLoading(true);
      const reportService = new ReportService();
      const response = await reportService.updateReportStatus(
        item._id,
        item.product._id,
        {
          status: newStatus,
          productStatus: newProductStatus,
        }
      );

      if (response.status === 'success') {
        toast.success('Cập nhật trạng thái báo cáo thành công');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error('Lỗi cập nhật trạng thái báo cáo:', error);
      toast.error('Cập nhật trạng thái báo cáo thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white py-3 px-4 rounded-lg w-md shadow-xl z-50 h-fit flex flex-col">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold">Giải quyết báo cáo</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 cursor-pointer"
          >
            x
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 text-left">
          {item && (
            <div className="flex gap-1 mb-2">
              <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
                ID
              </label>
              <input
                value={item._id}
                disabled
                className="flex-3 border px-2 py-1 text-[0.65rem] bg-gray-100 w-full"
              />
            </div>
          )}

          {/* Code */}
          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Người báo cáo
            </label>
            <input
              name="code"
              value={item.user.username}
              disabled
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full bg-gray-100 cursor-not-allowed"
            />
          </div>
          {/* Discount quantity */}
          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Sản phẩm báo cáo
            </label>
            <input
              type="text"
              name="product_name"
              value={item.product.name}
              disabled
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full bg-gray-100 cursor-not-allowed"
            />
          </div>

          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Nội dung
            </label>
            <textarea
              name="content"
              value={item.content}
              disabled
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full bg-gray-100 cursor-not-allowed"
            />
          </div>

          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Phản hồi từ người bán
            </label>
            <input
              type="text"
              name="seller_response"
              value={item.seller_response}
              disabled
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full bg-gray-100 cursor-not-allowed"
            />
          </div>

          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Ngày báo cáo
            </label>
            <input
              type="datetime-local"
              name="created_at"
              value={FormatDatetimeInput(item.createdAt)}
              disabled
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full bg-gray-100 cursor-not-allowed"
            />
          </div>

          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Trạng thái
            </label>
            <select
              name="status"
              value={item.status}
              disabled
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full bg-gray-100 cursor-not-allowed"
            >
              <option value="open">Mở</option>
              <option value="in_review">Cần xem xét</option>
              <option value="resolved">Đã giải quyết</option>
              <option value="closed">Đã đóng</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 my-4 text-[0.65rem]">
          <button
            onClick={() => handleUpdate('closed', 'available')}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            {loading ? 'Đang cập nhật...' : 'Từ chối và đóng báo cáo'}
          </button>
          <button
            onClick={() => handleUpdate('closed', 'hidden')}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            {loading ? 'Đang cập nhật...' : 'Đồng ý với báo cáo'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportEditModal;
