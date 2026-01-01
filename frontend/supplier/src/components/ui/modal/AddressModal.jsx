import { useState } from 'react';

const AddressModal = ({ isOpen, onClose, receiverInfo, onUpdate }) => {
  const [data, setData] = useState({
    name: receiverInfo ? receiverInfo.name : '',
    phone: receiverInfo ? receiverInfo.phone : '',
    address: receiverInfo ? receiverInfo.address : '',
    default: receiverInfo ? receiverInfo.default : false,
  });

  const resetData = () => {
    setData({
      name: '',
      phone: '',
      address: '',
      default: false,
    });
  };

  if (!isOpen) return null;

  const handleAddNewInfo = () => {
    onUpdate(data);
    resetData();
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
      <div className="relative bg-white p-6 rounded-lg w-lg shadow-xl z-50">
        <h2 className="text-md font-theme-dosis uppercase font-semibold mb-4">
          Thông tin giao hàng
        </h2>
        {/*----- Them thong tin giao hang moi*/}
        {/* Tên người nhận */}
        <details open={true} className={`collapse h-auto rounded-lg p-0 m-0`}>
          <summary
            className={`collapse-title text-sm font-theme-dosis font-semibold text-left cursor-pointer uppercase`}
          >
            {receiverInfo ? 'Cập nhật' : 'Thêm'} thông tin giao hàng{' '}
            {receiverInfo ? '' : 'mới'}
          </summary>
          {/* Tên người nhận */}
          <div className="mb-4 text-left flex flex-row items-center justify-around ">
            <label className={`w-30 block text-xs text-gray-600 mb-1 `}>
              Tên người nhận
            </label>
            <input
              type="text"
              className={`input input-sm ${!data.name ? '' : ''} `}
              value={data.name}
              onChange={(e) => setData({ ...data, name: e.target.value })}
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
              className={`checkbox checkbox-xs bg-gray-200 checked:bg-blue-600 checked:text-white `}
              checked={data.default}
              onChange={(e) => setData({ ...data, default: e.target.checked })}
              disabled={data.default}
            />
            <label className="block text-xs text-gray-600 ml-2 ">
              Đặt làm địa chỉ mặc định
            </label>
          </div>
        </details>
        {/* Nút hành động */}
        <div className="flex justify-end mt-">
          <button
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2 px-4 rounded-lg transition"
            onClick={handleAddNewInfo}
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddressModal;
