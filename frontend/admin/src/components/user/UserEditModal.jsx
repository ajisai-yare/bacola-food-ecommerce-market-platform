import React, { useState } from 'react';
import { toast } from 'react-toastify';

// Services
import UserService from '../../services/user.service';

const UserEditModal = ({ item, onSuccess, onClose }) => {
  const [formData, setFormData] = useState({
    _id: item && item._id ? item._id : null,
    username: item && item.username ? item.username : '',
    password: item && item.password ? item.password : '',
    full_name: item && item.full_name ? item.full_name : '',
    email: item && item.email ? item.email : '',
    phone: item && item.phone ? item.phone : '',
    role: item && item.role ? item.role : 'user', //user, supplier, admin
    status: item && item.status ? item.status : 'inactive', //active, inactive, banned
  });

  const handleChange = (field, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [field]: value,
    }));
  };

  // Handle check data before submit
  const beforeSubmit = (e) => {
    e.preventDefault();
    if (
      formData.username.trim() === '' ||
      formData.full_name.trim() === '' ||
      formData.email.trim() === '' ||
      formData.phone.trim() === '' ||
      formData.role.trim() === '' ||
      formData.status.trim() === ''
    ) {
      toast.error('Vui lòng điền đầy đủ thông tin!');
      return false;
    }
    return true;
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!beforeSubmit(e)) return;
    try {
      const userService = new UserService();
      if (item) {
        // Update
        const updatedItem = await userService.updateUser(item._id, formData);
        if (updatedItem.status === 'success') {
          toast.success(updatedItem.message || 'Cập nhật thành công!');
          onClose();
          onSuccess();
        } else {
          toast.error(updatedItem.message || 'Lỗi! Hãy thử lại sau.');
        }
      } else {
        // Create
        const newItem = await userService.createUser(formData);
        console.log('Newly created user response:', newItem);
        if (newItem.status === 'success') {
          toast.success(newItem.message || 'Thêm người dùng mới thành công!');
          onClose();
          onSuccess();
        } else {
          toast.error(newItem.message || 'Lỗi! Hãy thử lại sau.');
        }
      }
    } catch (error) {
      console.error('Lỗi khi lưu người dùng:', error);
      toast.error('Đã xảy ra lỗi khi lưu người dùng.');
    } finally {
      // Optional: any final steps
    }
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      <div className="relative bg-white p-6 rounded-lg w-sm shadow-xl z-50">
        <div className="modal-header mb-4">
          <h2 className="text-lg text-left font-semibold mb-6">
            {item ? 'Chỉnh sửa thông tin người dùng' : 'Thêm người dùng mới'}
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-1 text-[0.65rem]">
          <div
            className={`flex flex-row mb-1 items-center ${!item ? 'hidden' : ''}`}
          >
            <label className="flex-1 text-left font-medium text-gray-700">
              ID
            </label>
            <input
              type="text"
              name="_id"
              value={formData._id}
              onChange={(event) => handleChange('_id', event.target.value)}
              className={`flex-4 border px-2 py-1 bg-gray-100 rounded`}
              disabled
            />
          </div>
          <div className="flex flex-row gap-1 py-1">
            <label className="flex-1 text-left font-medium text-gray-700">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={(event) => handleChange('username', event.target.value)}
              className="flex-4 border px-2 py-1 bg-gray-100 rounded"
              disal
              px
            />
          </div>
          <div className={`flex flex-row gap-1 py-1 ${item ? 'hidden' : ''}`}>
            <label className="flex-1 text-left font-medium text-gray-700">
              Mật khẩu
            </label>
            <input
              type="text"
              name="password"
              value={formData.password}
              onChange={(event) => handleChange('password', event.target.value)}
              className="flex-4 border px-2 py-1 bg-gray-100 rounded"
              px
            />
          </div>
          <div className="flex flex-row gap-1 py-1">
            <label className="flex-1 text-left font-medium text-gray-700">
              Họ tên
            </label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={(event) =>
                handleChange('full_name', event.target.value)
              }
              className="flex-4 border px-2 py-1 bg-gray-100 rounded"
              px
            />
          </div>
          <div className="flex flex-row gap-1 py-1">
            <label className="flex-1 text-left font-medium text-gray-700">
              Mail
            </label>
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={(event) => handleChange('email', event.target.value)}
              className="flex-4 border px-2 py-1 bg-gray-100 rounded"
              px
            />
          </div>
          <div className="flex flex-row gap-1 py-1">
            <label className="flex-1 text-left font-medium text-gray-700">
              SĐT
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={(event) => handleChange('phone', event.target.value)}
              className="flex-4 border px-2 py-1 bg-gray-100 rounded"
              px
            />
          </div>
          <div className="flex flex-row gap-1 py-1">
            <label className="flex-1 text-left font-medium text-gray-700">
              Vai trò
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={(event) => handleChange('role', event.target.value)}
              className="flex-4 border px-2 py-1 bg-gray-100 rounded"
            >
              <option value="user">Người dùng</option>
              <option value="supplier">Nhà cung cấp</option>
              <option value="admin">Quản trị viên</option>
            </select>
          </div>
          <div className={`flex flex-row gap-1 py-1 ${!item ? 'hidden' : ''}`}>
            <label className="flex-1 text-left font-medium text-gray-700">
              Trạng thái
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={(event) => handleChange('status', event.target.value)}
              className="flex-4 border px-2 py-1 bg-gray-100 rounded"
            >
              <option value="active">Hoạt động</option>
              <option value="inactive">Chưa kích hoạt</option>
              <option value="banned">Tạm khóa</option>
            </select>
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
              type="submit"
              className="px-4 py-2 rounded bg-green-500 text-white hover:bg-green-600 cursor-pointer"
            >
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserEditModal;
