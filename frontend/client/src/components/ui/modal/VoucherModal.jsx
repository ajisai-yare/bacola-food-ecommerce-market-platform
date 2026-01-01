import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FormatDatetime, FormatPrice } from '../../../utils';

import VoucherService from '../../../services/voucher.service';

import { FaShoppingBag } from 'react-icons/fa';

const VoucherModal = ({
  selectedVoucher,
  onClose,
  onSelectVoucher,
  subTotal,
}) => {
  const [items, setItems] = useState([]);

  const handleSelectVoucher = (voucher) => {
    if (onSelectVoucher) {
      onSelectVoucher(voucher);
    }
    onClose();
  };

  const fetchItems = async () => {
    const voucherService = new VoucherService();
    try {
      const response = await voucherService.getAllVouchers();
      console.log('Fetched vouchers:', response);
      // Lọc những voucher có min_order_value <= subTotal
      const filteredVouchers =
        response?.data?.vouchers.filter(
          (v) => subTotal.subtotal >= v.min_order_value
        ) || [];
      setItems(filteredVouchers);
    } catch (error) {
      console.error('Error fetching vouchers:', error);
    }
  };
  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white w-full max-w-lg max-h-96 rounded-sm shadow-xl overflow-hidden animate-in fade-in zoom-in p-0">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold">Mã giảm giá</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-black cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Voucher List */}
        <div className="max-h-[500px] overflow-y-auto divide-y">
          {items.length > 0 &&
            items.map((v, i) => (
              <div
                key={i}
                className={`flex p-4 gap-4  
              ${selectedVoucher && selectedVoucher._id === v._id ? 'bg-gray-100' : 'hover:bg-gray-100'}`}
              >
                {/* Left Logo */}
                <div className="w-25 h-20 flex-shrink-0 bg-orange-500 text-white rounded-lg flex flex-col items-center justify-center p-4 text-center gap-2">
                  <div className="text-3xl">
                    <FaShoppingBag />
                  </div>
                  <div className="text-xs font-semibold ">{v.code}</div>
                </div>

                {/* Content */}
                <div className="flex-1 text-left p-1">
                  <div className="font-semibold text-gray-800 text-sm">
                    Giảm{' '}
                    {v.discount_type === 'percent'
                      ? `${v.discount_value}% - Giảm tối đã 
                  ${FormatPrice(v.discount_max_value)}`
                      : `${FormatPrice(v.discount_value)} `}
                  </div>
                  <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                    Đơn tối thiểu từ {FormatPrice(v.min_order_value)}
                  </div>
                  <div className="mt-1 text-[0.6rem] text-gray-500 flex items-center gap-1">
                    Hết hạn: {FormatDatetime(v.end_date)}
                  </div>
                  {v.discount_qty && (
                    <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                      <progress
                        className="progress  text-orange-500"
                        value={v.discount_qty - v.used_qty}
                        max={v.discount_qty}
                      ></progress>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleSelectVoucher(v)}
                  className={`self-center border border-orange-500 text-orange-500 text-xs px-3 py-1 rounded-sm hover:bg-orange-200 transition 
                ${
                  selectedVoucher && selectedVoucher._id === v._id
                    ? 'bg-orange-100 cursor-not-allowed hover:bg-gray-300'
                    : 'cursor-pointer'
                }`}
                  disabled={selectedVoucher && selectedVoucher._id === v._id}
                >
                  {selectedVoucher && selectedVoucher._id === v._id
                    ? 'Đã áp dụng'
                    : 'Dùng ngay'}
                </button>
              </div>
            ))}
          {items.length === 0 && (
            <div className="p-4 text-center text-gray-500">
              Đơn hàng của bạn chưa đạt điều kiện sử dụng voucher nào.
              <div>Hãy tiếp tục mua sắm để nhận voucher phù hợp!</div>
              <Link to="/product">
                <button className="mt-2 bg-indigo-800 text-white py-1 px-2 rounded-xs text-sm cursor-pointer hover:bg-indigo-900">
                  Tiếp tục mua sắm
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoucherModal;
