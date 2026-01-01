const OrderStatisticPanel = ({ title, statistic }) => {
  if (!statistic) return null;
  console.log('OrderStatisticPanel received statistic:', statistic);
  const {
    totalOrders = 0,
    refundedOrders = 0,
    completedOrders = 0,
    cancelledOrders = 0,
    completedAmount = 0,
    refundAmount = 0,
    netRevenue = 0,
    platformFee = 0,
  } = statistic;

  return (
    <div className="text-[0.65rem] border rounded-xs bg-gray-50 sticky top-[64px] px-2">
      {/* TITLE */}
      <div className="font-semibold text-gray-700 my-2 text-sm text-left">
        {title}
      </div>

      {/* ORDER COUNT */}
      <Block title="Số lượng đơn">
        <Item label="Tổng đơn hàng" value={totalOrders} />
        <Item label="Đơn hoàn tiền" value={refundedOrders} />
        <Item label="Đơn hoàn thành" value={completedOrders} />
        <Item label="Đơn bị huỷ" value={cancelledOrders} />
      </Block>

      {/* MONEY */}
      <Block title="Doanh thu">
        <Item
          label="Tổng tiền hoàn trả"
          value={`${refundAmount.toLocaleString()} ₫`}
        />
        <Item
          label="Tổng tiền đơn hoàn thành"
          value={`${completedAmount.toLocaleString()} ₫`}
        />
        <Item label="Phí sàn" value={`${platformFee.toLocaleString()} ₫`} />
        <Item
          label="Doanh thu thực nhận"
          value={`${netRevenue.toLocaleString()} ₫`}
          highlight
        />
      </Block>
    </div>
  );
};

/* ================== SUB ================== */

const Block = ({ title, children }) => (
  <div className="border border-gray-200 rounded-xs p-2 mb-2">
    <div className="font-semibold text-gray-700 mb-1">{title}</div>
    <div className="space-y-1">{children}</div>
  </div>
);

const Item = ({ label, value, highlight }) => (
  <div className="flex justify-between">
    <span>{label}</span>
    <span
      className={`font-semibold ${
        highlight ? 'text-green-600' : 'text-gray-700'
      }`}
    >
      {value}
    </span>
  </div>
);

export default OrderStatisticPanel;
