import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

import ShippingInfoService from '../../../services/shipping.service';

const ReceiverInfoModal = ({ onClose, onUpdate, receiverInfo }) => {
  const [newInfo, setNewInfo] = useState({
    receiver_name: '',
    phone: '',
    address: '',
    is_default: false,
  });

  const [items, setItems] = useState([]);

  const fetchItems = async () => {
    try {
      const shippingInfoService = new ShippingInfoService();
      const response = await shippingInfoService.getMyShippingInfos();
      setItems(response.data.shippingInfos || []);
    } catch (error) {
      console.error('Error fetching items:', error);
    }
  };

  const handleAddNewInfo = async () => {
    try {
      if (!newInfo.receiver_name || !newInfo.phone || !newInfo.address) {
        toast.error('Vui lòng điền đầy đủ thông tin!');
        return;
      }
      if (newInfo.phone.length != 10 || newInfo.phone[0] != '0') {
        toast.error('Số điện thoại không hợp lệ!');
        return;
      }
      const shippingInfoService = new ShippingInfoService();
      const response = await shippingInfoService.addMyShippingInfo(newInfo);
      onUpdate(response?.data?.shippingInfo);
      onClose();
    } catch (error) {
      console.error('Error adding new info:', error);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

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

        {/*---------- Thông tin giao hàng hiện tại đã có ----------*/}
        {items.length > 0 &&
          items.map((info, index) => (
            <div
              key={index}
              className={`text-xs text-left mb-2 p-3 border rounded-lg cursor-pointer ${
                info._id === receiverInfo._id
                  ? 'bg-indigo-50 border-indigo-300 '
                  : 'bg-gray-50 border-gray-200'
              }`}
              onClick={() => onUpdate(info)}
            >
              <div className="flex justify-between mb-1">
                <div className="text-gray-700 font-semibold">
                  {info.receiver_name} - {info.phone}
                </div>
                <div className={` font-semibold text-indigo-600`}>
                  {info.is_default ? 'Mặc định' : ''}
                </div>
              </div>
              <div className="text-gray-700">{info.address}</div>
            </div>
          ))}

        {items.length > 0 && (
          <div className="divider text-xs font-theme-dosis font-semibold uppercase">
            Hoặc
          </div>
        )}

        {/*----- Them thong tin giao hang moi*/}
        {/* Tên người nhận */}
        <details
          open={!receiverInfo}
          className={`collapse collapse-arrow h-auto rounded-lg p-0 m-0`}
        >
          <summary
            className={`collapse-title text-sm font-theme-dosis font-semibold text-left cursor-pointer uppercase`}
          >
            Thêm thông tin giao hàng mới
          </summary>
          {/* Tên người nhận */}
          <div className="mb-4 text-left flex flex-row items-center justify-around ">
            <label className={`w-30 block text-xs text-gray-600 mb-1 `}>
              Tên người nhận
            </label>
            <input
              type="text"
              className={`input input-sm p-1 `}
              value={newInfo.receiver_name}
              onChange={(e) =>
                setNewInfo({ ...newInfo, receiver_name: e.target.value })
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
              className={`input input-sm p-1`}
              value={newInfo.phone}
              onChange={(e) =>
                setNewInfo({ ...newInfo, phone: e.target.value })
              }
            />
          </div>

          {/* Địa chỉ */}
          <div className="mb-4 text-left flex flex-row items-center justify-around ">
            <label className={`w-30 block text-xs text-gray-600 mb-1 `}>
              Địa chỉ
            </label>
            <input
              type="text"
              className={` input input-sm p-1`}
              value={newInfo.address}
              onChange={(e) =>
                setNewInfo({ ...newInfo, address: e.target.value })
              }
            />
          </div>

          {/* Đặt làm địa chỉ mặc định */}
          <div className="mb-4 text-left flex flex-row items-center">
            <input
              type="checkbox"
              className="checkbox checkbox-xs bg-gray-200 checked:bg-indigo-600 checked:text-white"
              checked={newInfo.is_default}
              onChange={(e) =>
                setNewInfo({ ...newInfo, is_default: e.target.checked })
              }
            />
            <label className="block text-xs text-gray-600 ml-2 ">
              Đặt làm địa chỉ mặc định
            </label>
          </div>
        </details>
        {/* Nút hành động */}
        <div className="flex justify-end mt-4">
          <button
            className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2 px-4 rounded-lg transition cursor-pointer"
            onClick={() => handleAddNewInfo()}
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiverInfoModal;
