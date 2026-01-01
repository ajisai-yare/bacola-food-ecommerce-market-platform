import React from 'react';
import OrderItemCard from './OrderItemCard';
import ReceiverInfoSection from './ReceiverInfoSection';
import PaymentSelector from './PaymentSelector';
import VoucherSelector from './VoucherSelector';
import SubtotalSection from './SubtotalSection';

const OrderGroup = ({
  index,
  order,
  onChangeReceiver,
  onChangePayment,
  onChangeVoucher,
  subTotal,
}) => {
  const handleReceiverChange = (info) => {
    onChangeReceiver(index, info);
  };

  const handlePaymentChange = (value) => {
    onChangePayment(index, value);
  };

  const handleVoucherSelect = (voucher) => {
    onChangeVoucher(index, voucher);
  };

  return (
    <div className="order-group bg-white shadow-sm rounded-lg py-3">
      <div className="font-semibold text-sm text-left uppercase border-b p-3 mb-1">
        Thông tin đặt hàng
      </div>
      <ReceiverInfoSection
        receiverInfo={order.receiverInfo}
        onChange={handleReceiverChange}
      />

      {order.items.map((item) => (
        <div key={item._id} className="mx-5">
          <OrderItemCard item={item} sellerName={order.display_name} />
        </div>
      ))}

      <PaymentSelector value={order.payment} onChange={handlePaymentChange} />

      <VoucherSelector
        voucher={order.voucher}
        onSelect={handleVoucherSelect}
        subTotal={subTotal}
      />

      <SubtotalSection subtotal={order.subtotal} />
    </div>
  );
};

export default OrderGroup;
