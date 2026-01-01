const PaymentSelector = ({ value, onChange }) => {
  return (
    <div className="mt-4 text-xs text-left w-full px-5 border-y py-2 border-gray-200">
      <p className="mb-1 text-[0.8rem] font-semibold">Phương thức thanh toán</p>
      <div
        className={`mt-2 flex flex-row gap-2 items-center cursor-pointer ] ${
          value === 'cod' ? 'text-sky-500' : 'border-gray-300'
        }`}
        onClick={() => onChange('cod')}
      >
        <input
          type="checkbox"
          checked={value === 'cod'}
          readOnly
          className="size-3 cursor-pointer accent-sky-500 "
        />
        <span className="text-[0.725rem">Thanh toán khi nhận hàng (COD)</span>
      </div>
    </div>
  );
};

export default PaymentSelector;
