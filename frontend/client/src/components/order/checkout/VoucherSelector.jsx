import { useState } from 'react';

// Components
import VoucherModal from '../../ui/modal/VoucherModal';

//Icons
import { IoIosArrowForward } from 'react-icons/io';

const VoucherSelector = ({ voucher, onSelect, subTotal }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <div className="text-xs text-left w-full px-5  py-2">
      <div className="w-full  flex flex-row justify-between items-center">
        <p className="mb-1 text-[0.8rem] font-semibold">Áp dụng mã giảm giá</p>

        {!voucher._id ? (
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-sky-500 text-sm mb-2 cursor-pointer"
          >
            <IoIosArrowForward />
          </button>
        ) : (
          <div className="text-sm text-sky-500">{voucher.code}</div>
        )}
      </div>

      {isModalOpen && (
        <VoucherModal
          selectedVoucher={voucher}
          onClose={() => setIsModalOpen(false)}
          onSelectVoucher={onSelect}
          subTotal={subTotal}
        />
      )}
    </div>
  );
};

export default VoucherSelector;
