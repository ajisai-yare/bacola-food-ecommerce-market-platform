import { useState } from 'react';

import ReceiverInfoModal from '../checkout/ReceiverInfoModal';

const ReceiverInfoSection = ({ receiverInfo, onChange }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div
      className={`text-[0.725rem] mx-5 my-3 rounded-lg p-2 ${receiverInfo ? 'bg-sky-100 border border-sky-300' : 'bg-red-50 border border-red-300'}`}
    >
      <div className="flex justify-between ">
        <p className="font-semibold text-[0.8rem] py-1">Thông tin nhận hàng</p>
        <button
          onClick={() => setIsModalOpen(true)}
          className="text-sky-700 text-[0.8rem]  hover:underline cursor-pointer text-sm"
        >
          Thay đổi
        </button>
      </div>

      {receiverInfo ? (
        <div className="flex flex-col justify-start items-start">
          <div className="flex flex-row space-x-1">
            <div>{receiverInfo.receiver_name}</div>
            <div>-</div>
            <div>{receiverInfo.phone}</div>
          </div>
          <div>{receiverInfo.address}</div>
        </div>
      ) : (
        <div className="text-red-600 text-sm">
          Vui lòng cung cấp thông tin nhận hàng.
        </div>
      )}

      {isModalOpen && (
        <ReceiverInfoModal
          onClose={() => setIsModalOpen(false)}
          onUpdate={(info) => {
            onChange(info);
            setIsModalOpen(false);
          }}
          receiverInfo={receiverInfo}
        />
      )}
    </div>
  );
};

export default ReceiverInfoSection;
