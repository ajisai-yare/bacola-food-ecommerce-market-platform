import { FormatDatetime } from '../../utils';

const DetailDeliveryModal = ({ onClose, order }) => {
  /**
   * Khai báo toàn bộ các mốc trạng thái có thể hiển thị
   */
  const statusMap = [
    {
      status: 'processing',
      key: 'order_date',
      label: 'Đơn hàng được tạo',
    },
    {
      status: 'paid',
      key: 'paid_at',
      label: 'Đã xác nhận thanh toán',
    },
    {
      status: 'shipping',
      key: 'shipped_at',
      label: 'Đã bàn giao cho đơn vị vận chuyển',
    },
    {
      status: 'delivered',
      key: 'delivered_at',
      label: 'Đã giao hàng',
    },
    {
      status: 'completed',
      key: 'completed_at',
      label: 'Đơn hàng hoàn thành',
    },
    {
      status: 'returned',
      key: 'returned_at',
      label: 'Trả hàng / Hoàn tiền',
    },
    {
      status: 'cancelled',
      key: 'cancelled_at',
      label: 'Đơn hàng bị hủy',
    },
  ];

  /**
   * Định nghĩa flow hợp lệ cho từng trạng thái hiện tại
   * (ĐÂY LÀ PHẦN QUAN TRỌNG NHẤT)
   */
  const statusFlowMap = {
    processing: ['processing'],
    paid: ['processing', 'paid'],
    shipping: ['processing', 'paid', 'shipping'],
    delivered: ['processing', 'paid', 'shipping', 'delivered'],
    completed: ['processing', 'paid', 'shipping', 'delivered', 'completed'],
    cancelled: ['processing', 'cancelled'],
    returned: ['processing', 'paid', 'shipping', 'delivered', 'returned'],
  };

  /**
   * Lấy danh sách status được phép hiển thị theo trạng thái hiện tại
   */
  const allowedStatuses = statusFlowMap[order?.status] || [];

  /**
   * Build history an toàn
   */
  const history = statusMap
    .filter(
      (item) => allowedStatuses.includes(item.status) && order?.[item.key]
    )
    .sort(
      (a, b) =>
        new Date(order[a.key]).getTime() - new Date(order[b.key]).getTime()
    );

  console.log('history', history);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white w-full max-w-md rounded-md shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h2 className="text-sm font-semibold text-gray-700">
            Chi tiết quá trình vận chuyển
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-lg"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="px-4 py-3 text-[0.7rem]">
          <table className="w-full border border-gray-300 border-collapse">
            <thead>
              <tr className="bg-orange-100 font-semibold">
                <th className="border border-gray-300 px-2 py-1 text-left">
                  Trạng thái
                </th>
                <th className="border border-gray-300 px-2 py-1 text-left">
                  Thời gian
                </th>
              </tr>
            </thead>
            <tbody>
              {history.map((item, index) => (
                <tr
                  key={index}
                  className={`text-left ${item.status === order.status ? 'text-gray-700 bg-orange-50' : 'text-gray-500'}`}
                >
                  <td className="border border-gray-300 px-2 py-1">
                    {item.label}
                  </td>
                  <td className="border border-gray-300 px-2 py-1">
                    {FormatDatetime(order[item.key])}
                  </td>
                </tr>
              ))}

              {history.length === 0 && (
                <tr>
                  <td
                    colSpan={2}
                    className="border border-gray-300 px-2 py-3 text-center text-gray-400"
                  >
                    Chưa có thông tin cập nhật
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {order?.status === 'cancelled' && (
            <div className="mt-2 py-2 px-3 w-full text-left border-y-1 border-gray-300 flex flex-row  gap-2">
              <div>
                <h3 className="  mb-2">Lý do hủy đơn:</h3>
                <p className="text-red-600 font-semibold">
                  {order.cancel_reason ? order.cancel_reason : 'Không có lý do'}
                </p>
              </div>
              <div>
                <h3 className="  mb-2">Lý do hủy đơn:</h3>
                <p className="text-red-600 font-semibold">
                  {order.cancel_reason ? order.cancel_reason : 'Không có lý do'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs bg-sky-500 text-white rounded hover:bg-sky-600"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default DetailDeliveryModal;
