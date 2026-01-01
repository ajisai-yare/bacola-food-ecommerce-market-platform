import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FormatDatetime } from '../../utils';

// Services
import SupplierService from '../../services/supplier.service';

const SupplierEditModal = ({
  item,
  isApprove,
  onApprove,
  onSuccess,
  onClose,
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    _id: item && item._id ? item._id : null,
    store_name: item && item.store_name ? item.store_name : '',
    display_name: item && item.display_name ? item.display_name : '',
    business_license:
      item && item.business_license ? item.business_license : '',
    address: item && item.address ? item.address : '',
    contact_phone: item && item.contact_phone ? item.contact_phone : '',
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
      formData.store_name.trim() === '' ||
      formData.display_name.trim() === '' ||
      formData.business_license.trim() === '' ||
      formData.address.trim() === '' ||
      formData.contact_phone.trim() === '' ||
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
      setLoading(true);
      const supplierService = new SupplierService();
      if (item && !isApprove) {
        // Update
        const updatedItem = await supplierService.updateSupplier(
          item._id,
          formData
        );
        if (updatedItem.status === 'success') {
          toast.success(updatedItem.message || 'Cập nhật thành công!');
          onClose();
          onSuccess();
        } else {
          toast.error(updatedItem.message || 'Lỗi! Hãy thử lại sau.');
        }
      } else if (item && isApprove) {
        onApprove(item._id);
        setLoading(false);
        onClose();
      } else {
        // Create
        const newItem = await supplierService.createSupplier(formData);
        console.log('Newly created supplier response:', newItem);
        if (newItem.status === 'success') {
          toast.success(newItem.message || 'Thêm cửa hàng mới thành công!');
          onClose();
          onSuccess();
        } else {
          toast.error(newItem.message || 'Lỗi! Hãy thử lại sau.');
        }
      }
    } catch (error) {
      console.error('Lỗi khi lưu cửa hàng:', error);
      toast.error('Đã xảy ra lỗi khi lưu cửa hàng.');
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

      <div className="relative bg-white p-4 rounded-lg w-sm shadow-xl z-50">
        <div className="modal-header flex flex-row justify-between items-baseline">
          <h2 className="text-lg text-left font-semibold ">
            {item && !isApprove
              ? 'Chỉnh sửa thông tin cửa hàng'
              : item && isApprove
                ? 'Phê duyệt cửa hàng'
                : 'Thêm cửa hàng mới'}
          </h2>
          {item && isApprove && (
            <div className="flex items-center text-[0.6rem] mb-4 text-gray-600">
              {FormatDatetime(item.created_at)}
            </div>
          )}
        </div>
        <form onSubmit={handleSubmit} className="space-y-1 text-[0.65rem]">
          {/* Info Section */}
          <div
            className={`flex flex-row mb-1 items-center  ${!item ? 'hidden' : ''}`}
          >
            <label className="flex-1 text-left font-medium text-gray-700">
              ID
            </label>
            <input
              type="text"
              name="_id"
              value={formData._id}
              onChange={(event) => handleChange('_id', event.target.value)}
              className={`flex-3 border px-2 py-1 bg-gray-100 rounded`}
              disabled
            />
          </div>
          <div className="flex flex-row gap-1 py-1">
            <label className="flex-1 text-left font-medium text-gray-700">
              Tên cửa hàng
            </label>
            <input
              type="text"
              name="store_name"
              value={formData.store_name}
              onChange={(event) =>
                handleChange('store_name', event.target.value)
              }
              className="flex-3 border px-2 py-1 bg-gray-100 rounded"
              disabled={isApprove}
            />
          </div>
          <div
            className={`flex flex-row gap-1 py-1 ${item && isApprove ? 'hidden' : ''}`}
          >
            <label className="flex-1 text-left font-medium text-gray-700">
              Tên hiển thị
            </label>
            <input
              type="text"
              name="display_name"
              value={formData.display_name}
              onChange={(event) =>
                handleChange('display_name', event.target.value)
              }
              className="flex-3 border px-2 py-1 bg-gray-100 rounded"
              disabled={isApprove}
            />
          </div>
          <div className="flex flex-row gap-1 py-1">
            <label className="flex-1 text-left font-medium text-gray-700">
              Giấy phép
            </label>
            <input
              type="text"
              name="business_license"
              value={formData.business_license}
              onChange={(event) =>
                handleChange('business_license', event.target.value)
              }
              className="flex-3 border px-2 py-1 bg-gray-100 rounded"
              disabled={isApprove}
            />
          </div>
          <div className="flex flex-row gap-1 py-1">
            <label className="flex-1 text-left font-medium text-gray-700">
              Địa chỉ
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={(event) => handleChange('address', event.target.value)}
              className="flex-3 border px-2 py-1 bg-gray-100 rounded"
              disabled={isApprove}
            />
          </div>
          <div className="flex flex-row gap-1 py-1">
            <label className="flex-1 text-left font-medium text-gray-700">
              SĐT
            </label>
            <input
              type="text"
              name="contact_phone"
              value={formData.contact_phone}
              onChange={(event) =>
                handleChange('contact_phone', event.target.value)
              }
              className="flex-3 border px-2 py-1 bg-gray-100 rounded"
              disabled={isApprove}
            />
          </div>
          <div className={`flex flex-row gap-1 py-1 ${!item ? 'hidden' : ''}`}>
            <label className="flex-1 text-left font-medium text-gray-700">
              Trạng thái
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={(event) => handleChange('status', event.target.value)}
              className="flex-3 border px-2 py-1 bg-gray-100 rounded"
              disabled={isApprove}
            >
              <option value="active">Đang hoạt động</option>
              <option value="pending">Chờ phê duyệt</option>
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
              className={`px-4 py-2 rounded bg-green-500 text-white hover:bg-green-600 cursor-pointer ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={loading}
            >
              {!loading && !item && !isApprove ? (
                'Lưu'
              ) : !loading && item && isApprove ? (
                'Phê duyệt cửa hàng'
              ) : !loading && !item && !isApprove ? (
                'Thêm'
              ) : loading ? (
                <span className="loading-dots loading-sm "></span>
              ) : (
                ''
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SupplierEditModal;
