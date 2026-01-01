import React, { useState, useEffect } from 'react';

// Services
import UserService from '../../services/user.service';

const UserListModal = ({ selectedItem, handleSelectItem, onClose }) => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const fetchItems = async () => {
    try {
      const userService = new UserService();
      const response = await userService.getUsersByFilter();
      const data = response.data || {};
      setItems(data.users || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('Lỗi khi tải danh mục:', error);
      setItems([]);
    }
  };

  const handleChoose = (item) => {
    handleSelectItem(item);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      <div className="relative bg-white p-6 rounded-lg w-xl shadow-xl z-50">
        <div className="modal-header mb-4">
          <h2 className="text-lg text-left font-semibold mb-6">
            Danh sách người dùng
          </h2>
        </div>
        <div
          className={`text-left text-gray-500  ${total === 0 ? 'text-md m-0' : 'text-xs m-2'}`}
        >
          {total} kết quả
        </div>
        {/* User Table */}
        <div
          className={`max-h-80 overflow-y-auto truncate overflow-scroll ${total === 0 ? 'hidden' : ''}`}
        >
          <table className="min-w-full table-auto border-collapse border border-gray-200 text-[0.65rem] text-left">
            <thead className="bg-indigo-100 sticky top-0">
              <tr className="">
                <th className="border border-gray-300 px-4 py-2 text-left">
                  ID
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left">
                  Username
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left">
                  Email
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left"></th>
              </tr>
            </thead>
            <tbody className="">
              {items.map((item) => (
                <tr
                  key={item._id}
                  className={`${selectedItem && selectedItem._id === item._id ? 'bg-gray-200' : ''}`}
                >
                  <td className="border border-gray-300 px-4 py-2">
                    {item._id}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {item.username}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {item.email}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    <input
                      type="radio"
                      name="selectedUser"
                      value={item._id}
                      checked={selectedItem && selectedItem._id === item._id}
                      onChange={() => handleChoose(item)}
                      className="accent-indigo-600 cursor-pointer"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-end gap-3 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserListModal;
