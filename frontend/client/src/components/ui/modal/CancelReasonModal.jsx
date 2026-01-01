import { useState } from 'react';

const CANCEL_REASONS = [
  'Đặt nhầm sản phẩm',
  'Muốn thay đổi số lượng',
  'Không muốn mua nữa',
  'Tìm được giá tốt hơn ở nơi khác',
  'Nhập thông tin nhận hàng sai',
  'Cửa hàng yêu cầu hủy đơn',
  'Khác...',
];

const CancelReasonModal = ({ onClose, onSubmit }) => {
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  const handleConfirm = () => {
    const reason = selectedReason === 'Khác...' ? customReason : selectedReason;
    if (!reason) return;
    onSubmit(reason);
    setSelectedReason('');
    setCustomReason('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white p-2 w-sm rounded-xs shadow-xl overflow-hidden animate-in fade-in zoom-in">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold">Lý do huỷ đơn hàng</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-black cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Reason List */}
        <div className="max-h-[400px] overflow-y-auto divide-y">
          {CANCEL_REASONS.map((reason) => (
            <div
              key={reason}
              className={`px-3 py-2 cursor-pointer transition text-left text-xs ${
                selectedReason === reason ? 'bg-gray-100' : 'hover:bg-gray-100'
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
            disabled={!selectedReason}
            className="btn bg-sky-500 text-white hover:bg-sky-600"
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelReasonModal;
