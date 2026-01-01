import { FormatPrice, FormatDatetime } from '../../utils';

const OrderDetailModal = ({ order, onClose }) => {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative bg-white w-[900px] max-h-[90vh] rounded-lg shadow-xl flex flex-col">
        {/* HEADER */}
        <div className="px-5 py-3 rounded-t-lg flex justify-between items-center ">
          <div className="flex flex-row gap-3 items-baseline">
            <h2 className="font-semibold text-lg text-green-700">
              Chi tiết đơn hàng
            </h2>
            <p className="text-xs text-gray-500">ID: {order._id}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 text-lg"
          >
            ✕
          </button>
        </div>
        {/* BODY */}
        {/* BODY */}
        <div className="p-5 overflow-y-auto text-[0.7rem] flex-1">
          {/* ===== ROW 1: ORDER INFO + TIMELINE ===== */}
          <div className="grid grid-cols-2 ">
            {/* ===== LEFT: ORDER INFO ===== */}
            <div className="border-r pr-5">
              <div>
                <h3 className="font-semibold mb-2 text-green-700">Người đặt</h3>
                <div className="space-y-1">
                  <Info label="Họ tên" value={order.user?.full_name} />
                  <Info label="Username" value={order.user?.username} />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="font-semibold mb-2 text-green-700">
                  Thông tin nhận hàng
                </h3>
                <div className="space-y-1">
                  <Info label="Họ tên" value={order?.shipping?.receiver_name} />
                  <Info label="Điện thoại" value={order?.shipping?.phone} />
                  <Info label="Địa chỉ" value={order?.shipping?.address} />
                </div>
              </div>
            </div>

            {/* ===== RIGHT: ORDER TIMELINE ===== */}
            <section>
              <h3 className="font-semibold mb-3 text-green-700">
                Theo dõi trạng thái
              </h3>

              <div className="space-y-1 pl-5">
                {[
                  { label: 'Tạo đơn', date: order.created_at },
                  { label: 'Chờ xử lý', date: order.order_date },
                  { label: 'Xác nhận', date: order.paid_at },
                  { label: 'Vận chuyển', date: order.shipped_at },
                  { label: 'Đã giao', date: order.delivered_at },
                  { label: 'Hoàn tất', date: order.completed_at },
                  { label: 'Huỷ đơn', date: order.cancelled_at },
                  { label: 'Hoàn tiền', date: order.returned_at },
                ]
                  .filter((s) => s.date)
                  .map((step, index, arr) => (
                    <div key={index} className="flex gap-3 w-full">
                      <div className="flex flex-col  items-center">
                        <div className="w-3 h-3 rounded-full bg-green-600 mt-1" />
                        {index < arr.length - 1 && (
                          <div className="w-px flex-1 bg-gray-300 mt-1" />
                        )}
                      </div>

                      <div className="flex flex-row flex-2 text-left">
                        <div className="flex-1 font-medium text-gray-800">
                          {step.label}
                        </div>
                        <div className="flex-3 ext-gray-500 text-[0.65rem]">
                          {FormatDatetime(step.date)}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </div>

          {/* ===== ROW 2: USER + PAYMENT ===== */}
          <section className="grid grid-cols-2  mt-6">
            <div className="border-r pr-5">
              <h3 className="font-semibold mb-2 text-green-700">Thanh toán</h3>
              <div className="space-y-1">
                <Info
                  label="Phương thức"
                  value={
                    order.payment?.method === 'cod'
                      ? 'COD'
                      : order.payment?.method
                  }
                />
                <Info
                  label="Trạng thái"
                  value={
                    order.payment?.status === 'pending'
                      ? 'Chờ thanh toán'
                      : order.payment?.status === 'success'
                        ? 'Thành công'
                        : order.payment?.status === 'failed'
                          ? 'Thất bại'
                          : order.payment?.status === 'refunded'
                            ? 'Đã hoàn tiền'
                            : order.payment?.status === 'cancelled'
                              ? 'Đã huỷ'
                              : '-'
                  }
                />
                <Info
                  label="Số tiền"
                  value={FormatPrice(order.payment?.amount)}
                />
              </div>
            </div>
            <div className="pl-5">
              <div className="">
                <h3 className="font-semibold mb-2 text-green-700">Voucher</h3>
                {order.voucher ? (
                  <div className="space-y-1">
                    <Info label="Mã" value={order.voucher.code} />
                    <Info label="Loại" value={order.voucher.discount_type} />
                    <Info
                      label="Giảm"
                      value={FormatPrice(order.voucher.discount_value)}
                    />
                  </div>
                ) : (
                  <p className="text-gray-400">Không sử dụng</p>
                )}
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-green-700">Tổng tiền</h3>
                <div className="space-y-1">
                  <Info label="Tạm tính" value={FormatPrice(order.subtotal)} />
                  <Info
                    label="Phí ship"
                    value={FormatPrice(order.shipping_fee)}
                  />
                  <Info label="Giảm giá" value={FormatPrice(order.discount)} />
                  <Info
                    label="Tổng cộng"
                    value={FormatPrice(order.total_amount)}
                    highlight
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ===== PRODUCTS ===== */}
          <section className="mt-6">
            <table className="w-full border text-[0.65rem]">
              <thead className="bg-gray-100">
                <tr className="bg-green-50">
                  <th className="p-2 text-left">Tên sản phẩm</th>
                  <th className="p-2 text-center">SL</th>
                  <th className="p-2 text-right">Giá</th>
                  <th className="p-2 text-right">Tạm tính</th>
                </tr>
              </thead>
              <tbody>
                {order.order_details.map((od) => (
                  <tr key={od._id} className="border-t">
                    <td className="p-2 text-left">{od.product?.name}</td>
                    <td className="p-2 text-center">{od.quantity}</td>
                    <td className="p-2 text-right">
                      {FormatPrice(od.base_price)}
                    </td>
                    <td className="p-2 text-right">
                      {FormatPrice(od.base_price * od.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* ===== VOUCHER + TOTAL ===== */}
          <section className="grid grid-cols-2 gap-6 mt-6"></section>
        </div>
      </div>
    </div>
  );
};

const Info = ({ label, value, highlight }) => (
  <div className="flex justify-between flex-row">
    <span className="text-gray-500">{label}</span>
    <span className={`font-medium ${highlight ? 'text-green-700' : ''}`}>
      {value || '-'}
    </span>
  </div>
);

export default OrderDetailModal;
