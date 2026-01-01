import React, { useState } from 'react';
import { toast } from 'react-toastify';
// Services
import CategoryService from '../../services/category.service';

const CategoryEditModal = ({ item, onSuccess, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    _id: item ? item._id : '',
    name: item ? item.name : '',
    value: item ? item.value : '',
    group: item ? item.group : '',
    group_value: item ? item.group_value : '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleUpdate = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn cập nhật danh mục này không?'))
      return;
    try {
      setLoading(true);
      const categoryService = new CategoryService();
      const response = await categoryService.updateCategory(item._id, {
        name: data.name,
        value: data.value,
        group: data.group,
        group_value: data.group_value,
      });
      if (response.status === 'success') {
        toast.success('Cập nhật danh mục thành công');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.log('Lỗi cập nhật danh mục:', error);
      toast.error('Cập nhật danh mục thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    try {
      setLoading(true);
      const categoryService = new CategoryService();
      const response = await categoryService.createCategory({
        name: data.name,
        value: data.value,
        group: data.group,
        group_value: data.group_value,
      });
      if (response.status === 'success') {
        toast.success('Thêm danh mục thành công');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.log('Lỗi thêm danh mục:', error);
      toast.error('Thêm danh mục thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa danh mục này không?'))
      return;
    try {
      setLoading(true);
      const categoryService = new CategoryService();
      const response = await categoryService.deleteCategory(item._id);
      if (response.status === 'success') {
        toast.success('Xóa danh mục thành công');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.log('Lỗi xóa danh mục:', error);
      toast.error('Xóa danh mục thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      <div className="relative bg-white py-3 px-4 rounded-lg w-sm shadow-xl z-50 h-fit flex flex-col">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg text-left font-semibold">
            {item ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 cursor-pointer"
          >
            x
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2">
          <div className={`flex flex-row gap-1 mb-2 ${!item ? 'hidden' : ''}`}>
            <label className="flex-1 text-left text-[0.65rem] font-medium text-gray-600">
              ID
            </label>
            <input
              type="text"
              name="_id"
              value={data._id}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full cursor-not-allowed bg-gray-100"
              disabled
            />
          </div>
          <div className="flex flex-row gap-1 mb-2">
            <label className="flex-1 text-left text-[0.65rem] font-medium text-gray-600">
              Tên danh mục
            </label>
            <input
              type="text"
              name="name"
              value={data.name}
              onChange={(e) => handleChange(e)}
              className={`flex-3 border px-2 py-1 text-[0.65rem] w-full `}
            />
          </div>
          <div className={`flex flex-row gap-1 mb-2 ${!item ? 'hidden' : ''}`}>
            <label className="flex-1 text-left text-[0.65rem] font-medium text-gray-600">
              Slug danh mục
            </label>
            <input
              type="text"
              name="value"
              value={data.value}
              onChange={(e) => handleChange(e)}
              className={`flex-3 border px-2 py-1 text-[0.65rem] w-full `}
            />
          </div>
          <div className="flex flex-row gap-1 mb-2 items-start justify-start text-[0.65rem] text-left">
            <label className="flex-1 font-medium text-gray-600">
              Nhóm danh mục
            </label>
            <input
              type="text"
              name="group"
              value={data.group}
              onChange={(e) => handleChange(e)}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
            />
          </div>
          <div className={`flex flex-row gap-1 mb-2 ${!item ? 'hidden' : ''}`}>
            <label className="flex-1 text-left text-[0.65rem] font-medium text-gray-600">
              Slug nhóm
            </label>
            <input
              type="text"
              name="group_value"
              value={data.group_value}
              onChange={(e) => handleChange(e)}
              className={`flex-3 border px-2 py-1 text-[0.65rem] w-full `}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 my-4 text-[0.65rem]">
          {item && (
            <div className="flex flex-row justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDelete()}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600 cursor-pointer"
              >
                Xóa
              </button>
              <button
                type="button"
                onClick={() => handleUpdate()}
                className="px-4 py-2 rounded bg-green-500 text-white hover:bg-green-600 cursor-pointer"
              >
                {loading ? 'Đang cập nhật...' : 'Cập nhật'}
              </button>
            </div>
          )}
          {!item && (
            <button
              type="button"
              onClick={() => handleAdd()}
              className="px-4 py-2 rounded  bg-green-500 text-white hover:bg-green-600 cursor-pointer"
            >
              Thêm
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryEditModal;
