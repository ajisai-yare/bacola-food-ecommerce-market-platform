import { useState } from 'react';
import { toast } from 'react-toastify';
// Service
import ReportService from '../../../services/report.service.js';

const report_reasons = [
  'Sản phẩm có dấu hiệu lừa đảo',
  'Hàng giả, hàng nhái',
  'Sản phẩm không rõ nguồn gốc xuất xứ',
  'Hình ảnh sản phẩm không rõ ràng',
  'Sản phẩm có hình ảnh, nội dung phản cẩm, hoặc có thể gây phản cảm',
  'Tên sản phẩm không phù hợp với nội dung',
  'Sản phảm có dấu hiệu tăng đơn ảo',
  'Sản phẩm bị cấm buôn bán (Động vật hoang dã, thuốc lá, ma túy, vũ khí,...)',
  'Khác...',
];

const ReportModal = ({ onClose, productId, supplierId }) => {
  const [loading, setLoading] = useState(false);
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  const beforeSubmit = () => {
    const reason = selectedReason === 'Khác...' ? customReason : selectedReason;
    if (!reason) return;
  };

  const handleConfirm = async () => {
    try {
      beforeSubmit();
      if (
        !window.confirm('Bạn có chắc chắn muốn báo cáo sản phẩm này không?')
      ) {
        return;
      }
      setLoading(true);
      const reportService = new ReportService();
      const reportData = {
        content: selectedReason === 'Khác...' ? customReason : selectedReason,
        supplierId: supplierId,
      };
      const response = await reportService.createProductReport(
        productId,
        reportData
      );
      if (response.status === 'success') {
        toast.success('Báo cáo sản phẩm thành công');
        onClose();
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      toast.error('Có lỗi xảy ra khi báo cáo sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white p-2 w-sm rounded-xs shadow-xl overflow-hidden animate-in fade-in zoom-in">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-md font-semibold">Báo cáo sản phẩm</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-black cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Reason List */}
        <div className="max-h-[400px] overflow-y-auto divide-y">
          {report_reasons.map((reason) => (
            <div
              key={reason}
              className={`px-3 py-2 cursor-pointer transition text-left text-[0.65rem] ${
                selectedReason === reason
                  ? 'bg-gray-100 text-red-500 '
                  : 'hover:bg-gray-100 hover:text-red-500'
              }`}
              onClick={() => setSelectedReason(reason)}
            >
              {reason}
            </div>
          ))}

          {selectedReason === 'Khác...' && (
            <div className="p-4">
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-xs text-xs"
                placeholder="Nhập lý do khác..."
                rows="3"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3  border-t flex justify-end space-x-3">
          <button
            onClick={handleConfirm}
            disabled={!selectedReason || loading}
            className="btn bg-red-500 text-white hover:bg-red-600"
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
