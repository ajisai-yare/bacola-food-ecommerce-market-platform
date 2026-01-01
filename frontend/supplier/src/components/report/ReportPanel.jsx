import React, { useState, useEffect } from 'react';
import { FormatDatetime } from '../../utils';
// Services
import ReportService from '../../services/report.service';
// Icons
import { BsThreeDots } from 'react-icons/bs';
import { IoIosArrowForward } from 'react-icons/io';

const STATUS_TEXT = {
  open: 'Đang mở',
  resolved: 'Người bán đã xử lý',
  in_review: 'Chờ admin xem xét',
  closed: 'Đã đóng',
};

const STATUS_COLOR = {
  open: 'text-red-600',
  resolved: 'text-green-600',
  in_review: 'text-orange-600',
  closed: 'text-gray-600',
};

const ReportPanel = ({ report, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [isOpenOptions, setIsOpenOptions] = useState(false);
  const [currentStatus, setCurrentStatus] = useState('');
  const [sellerResponse, setSellerResponse] = useState('');

  useEffect(() => {
    if (report) {
      setCurrentStatus(report.status);
      setSellerResponse(report.seller_response || '');
    }
  }, [report]);

  const handleClose = () => {
    setIsOpenOptions(false);
    onClose();
  };

  const updateStatus = async (status) => {
    if (status === 'in_review' && !sellerResponse.trim()) {
      alert('Vui lòng nhập phản hồi trước khi gửi admin.');
      return;
    }
    if (
      status === 'resolved' &&
      !confirm('Bạn có chắc chắn muốn ẩn sản phẩm và xử lý báo cáo này không?')
    ) {
      return;
    }

    try {
      setLoading(true);
      const service = new ReportService();
      let updatedData = {
        status,
      };
      if (sellerResponse.trim()) {
        updatedData.seller_response = sellerResponse;
      }
      const res = await service.updateReport(report._id, updatedData);
      if (res?.status === 'success') {
        setCurrentStatus(status);
        onSuccess?.();
      }
    } catch (err) {
      console.error('Update report error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!report) return null;

  return (
    <div className="text-[0.65rem] border rounded-xs bg-gray-50 sticky top-[64px] px-2">
      {/* OPTIONS */}
      <div className="flex justify-end py-2">
        <button
          onClick={() => setIsOpenOptions(!isOpenOptions)}
          className="p-1 hover:bg-gray-200 rounded-xs"
        >
          <BsThreeDots size={14} />
        </button>

        {isOpenOptions && (
          <div className="absolute right-4 top-6 bg-white border rounded-xs shadow z-10">
            <button
              className="px-3 py-1 hover:bg-gray-100 w-full text-left cursor-pointer text-[0.65rem]"
              onClick={handleClose}
            >
              Làm mới
            </button>
          </div>
        )}
      </div>

      {/* HEADER */}
      <div className="font-semibold text-gray-700 mb-2">
        Thông tin báo cáo #{report._id}
      </div>

      {/* USER */}
      <div className="border rounded-xs p-2 mb-2">
        <div className="font-semibold mb-1">Người báo cáo</div>
        <div className="flex items-center gap-2">
          <img
            src={report.user?.avatar?.image_url || '/avatar-default.png'}
            className="w-6 h-6 rounded-full object-cover"
          />
          <span>{report.user?.full_name}</span>
        </div>
      </div>

      {/* PRODUCT */}
      <div className="border rounded-xs p-2 mb-2">
        <div className="font-semibold mb-1">Sản phẩm</div>

        <div className="flex items-center gap-2">
          <img
            src={report.product?.image?.image_url}
            className="w-10 h-10 rounded object-cover"
          />
          <div className="text-left">
            <div className="font-medium line-clamp-1">
              {report.product?.name}
            </div>
            <div className="text-[0.6rem] text-gray-400">
              ID: {report.product_id}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 mt-1 text-orange-600 cursor-pointer hover:underline">
          <span>Xem chi tiết sản phẩm</span>
          <IoIosArrowForward />
        </div>
      </div>

      {/* CONTENT */}
      <div className="border rounded-xs p-2 mb-2">
        <div className="font-semibold mb-1">Nội dung báo cáo</div>
        <p className="text-gray-700 bg-gray-50 p-2 rounded border-l-4 border-orange-500">
          {report.content}
        </p>
        <div className="text-gray-400 mt-1">
          {FormatDatetime(report.createdAt)}
        </div>
      </div>

      {/* SELLER RESPONSE */}
      {(currentStatus === 'open' || currentStatus === 'in_review') && (
        <div className="border rounded-xs p-2 mb-2">
          <div className="font-semibold mb-1">Phản hồi của người bán</div>
          <textarea
            rows={3}
            value={sellerResponse}
            onChange={(e) => setSellerResponse(e.target.value)}
            className="w-full border rounded-xs p-2 text-[0.65rem]"
            placeholder="Nhập phản hồi..."
          />
        </div>
      )}

      {/* STATUS */}
      <div className="border rounded-xs p-2 mb-2 flex justify-between">
        <span>Trạng thái:</span>
        <span className={`font-semibold ${STATUS_COLOR[currentStatus]}`}>
          {STATUS_TEXT[currentStatus]}
        </span>
      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-2 mb-3">
        {currentStatus === 'open' && (
          <>
            <button
              onClick={() => updateStatus('resolved')}
              className="cursor-pointer px-4 py-2 bg-green-600 text-white rounded-xs"
            >
              Ẩn sản phẩm và xử lý báo cáo
            </button>

            <button
              onClick={() => updateStatus('in_review')}
              className="cursor-pointer px-4 py-2 bg-orange-500 text-white rounded-xs"
            >
              Nhờ admin xem xét
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ReportPanel;
