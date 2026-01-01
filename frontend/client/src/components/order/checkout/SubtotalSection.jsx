import { FormatPrice } from '../../../utils';

const SubtotalSection = ({ subtotal }) => {
  return (
    <div className="px-5 py-2 border-t">
      <div className="flex justify-between text-xs mb-1">
        <span>Tạm tính</span>
        <span className="text-sm">{FormatPrice(subtotal.subtotal)}</span>
      </div>

      <div className="flex justify-between text-xs mb-1">
        <span>Giảm giá</span>
        <span>-{FormatPrice(subtotal.voucher)}</span>
      </div>

      <div className="flex justify-between text-xs mb-1">
        <span>Phí vận chuyển</span>
        <span>{FormatPrice(subtotal.shipping)}</span>
      </div>

      <div className="flex justify-between font-semibold mt-2">
        <span>Thành tiền</span>
        <span>
          {FormatPrice(
            subtotal.subtotal - subtotal.voucher + subtotal.shipping
          )}
        </span>
      </div>
    </div>
  );
};

export default SubtotalSection;
