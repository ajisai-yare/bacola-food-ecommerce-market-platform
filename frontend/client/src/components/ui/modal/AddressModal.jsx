import { useState } from 'react';
import { toast } from 'react-toastify';
// Services

const AddressModal = ({ onClose, receiverInfo, onUpdate }) => {
  const [data, setData] = useState({
    _id: receiverInfo ? receiverInfo._id : null,
    receiver_name: receiverInfo ? receiverInfo.receiver_name : '',
    phone: receiverInfo ? receiverInfo.phone : '',
    address: receiverInfo ? receiverInfo.address : '',
    is_default: receiverInfo ? receiverInfo.is_default : false,
  });

  const handleUpdate = async () => {
    if (!data.receiver_name || !data.phone || !data.address) {
      toast.error('Vui lòng điền đầy đủ thông tin!');
      return;
    }
    onUpdate(data);
    onClose();
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      {/* Overlay làm mờ và tối nền */}
      <div
        className="absolute inset-0 bg-black opacity-10 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      {/* Nội dung modal */}
      <div className="relative bg-white p-6 rounded-xs w-md shadow-xl z-50">
        <h2 className="text-sm uppercase font-semibold mb-4">
          Thông Tin Giao Hàng
        </h2>
        {/*----- Them thong tin giao hang moi*/}
        {/* Tên người nhận */}
        <div className="mb-4 text-left flex flex-row items-center justify-around ">
          <label className={`w-30 block text-xs text-gray-600 mb-1 `}>
            Tên người nhận
          </label>
          <input
            type="text"
            className={`input input-sm ${!data.receiver_name ? '' : ''} `}
            value={data.receiver_name}
            onChange={(e) =>
              setData({ ...data, receiver_name: e.target.value })
            }
          />
        </div>

        {/* Số điện thoại */}
        <div className="mb-4 text-left flex flex-row items-center justify-around ">
          <label className={`w-30 block text-xs text-gray-600 mb-1 `}>
            Số điện thoại
          </label>
          <input
            type="text"
            className={`input input-sm ${!data.phone ? '' : ''}`}
            value={data.phone}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
          />
        </div>

        {/* Địa chỉ */}
        <div className="mb-4 text-left flex flex-row items-center justify-around ">
          <label className={`w-30 block text-xs text-gray-600 mb-1 `}>
            Địa chỉ
          </label>
          <input
            type="text"
            className={` input input-sm ${!data.address ? '' : ''}`}
            value={data.address}
            onChange={(e) => setData({ ...data, address: e.target.value })}
          />
        </div>

        {/* Đặt làm địa chỉ mặc định */}
        <div className="mb-4 text-left flex flex-row items-center">
          <input
            type="checkbox"
            className={`  checked:accent-sky-600 accent-sky-500 text-white `}
            checked={data.is_default}
            onChange={(e) => setData({ ...data, is_default: e.target.checked })}
          />
          <label className="block text-xs text-gray-600 ml-2">
            Đặt làm địa chỉ mặc định
          </label>
        </div>
        {/* Nút hành động */}
        <div className="flex justify-end">
          <button
            className={`w-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold py-2 px-4 rounded-xs transition cursor-pointer
              `}
            onClick={handleUpdate}
          >
            CẬP NHẬT
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddressModal;
