import React, { useState } from 'react';
import { toast } from 'react-toastify';
// Service
import VoucherService from '../../services/voucher.service.js';

const VoucherEditModal = ({ item, onSuccess, onClose }) => {
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState({
    _id: item ? item._id : '',
    code: item ? item.code : '',
    discount_type: item ? item.discount_type : 'percent',
    discount_qty: item ? item.discount_qty : '',
    used_qty: item ? (item.used_qty ?? 0) : 0,
    discount_value: item ? item.discount_value : '',
    discount_max_value: item ? (item.discount_max_value ?? '') : '',
    min_order_value: item ? item.min_order_value : 0,
    start_date: item ? item.start_date?.slice(0, 10) : '',
    end_date: item ? item.end_date?.slice(0, 10) : '',
    status: item ? item.status : 'active',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* ================= UPDATE ================= */
  const handleUpdate = async () => {
    if (
      !window.confirm('Bạn có chắc chắn muốn cập nhật mã giảm giá này không?')
    )
      return;

    try {
      setLoading(true);
      const voucherService = new VoucherService();
      const response = await voucherService.updateVoucher(item._id, {
        code: data.code,
        discount_type: data.discount_type,
        discount_qty: data.discount_qty || null,
        discount_value: data.discount_value,
        discount_max_value:
          data.discount_type === 'percent'
            ? data.discount_max_value || null
            : null,
        min_order_value: data.min_order_value,
        start_date: data.start_date,
        end_date: data.end_date,
        status: data.status,
      });

      if (response.status === 'success') {
        toast.success('Cập nhật mã giảm giá thành công');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error('Lỗi cập nhật mã giảm giá:', error);
      toast.error('Cập nhật mã giảm giá thất bại');
    } finally {
      setLoading(false);
    }
  };

  /* ================= ADD ================= */
  const handleAdd = async () => {
    try {
      setLoading(true);
      const voucherService = new VoucherService();
      const response = await voucherService.createVoucher({
        code: data.code,
        discount_type: data.discount_type,
        discount_qty: data.discount_qty || null,
        discount_value: data.discount_value,
        discount_max_value:
          data.discount_type === 'percent'
            ? data.discount_max_value || null
            : null,
        min_order_value: data.min_order_value,
        start_date: data.start_date,
        end_date: data.end_date,
        status: data.status,
      });

      if (response.status === 'success') {
        toast.success('Thêm mã giảm giá thành công');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error('Lỗi thêm mã giảm giá:', error);
      toast.error('Thêm mã giảm giá thất bại');
    } finally {
      setLoading(false);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa mã giảm giá này không?'))
      return;

    try {
      setLoading(true);
      const voucherService = new VoucherService();
      const response = await voucherService.deleteVoucher(item._id);
      if (response.status === 'success') {
        toast.success('Xóa mã giảm giá thành công');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error('Lỗi xóa mã giảm giá:', error);
      toast.error('Xóa mã giảm giá thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white py-3 px-4 rounded-lg w-md shadow-xl z-50 h-fit flex flex-col">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold">
            {item ? 'Chỉnh sửa mã giảm giá' : 'Thêm mã giảm giá mới'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 cursor-pointer"
          >
            x
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 text-left">
          {item && (
            <div className="flex gap-1 mb-2">
              <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
                ID
              </label>
              <input
                value={data._id}
                disabled
                className="flex-3 border px-2 py-1 text-[0.65rem] bg-gray-100 w-full"
              />
            </div>
          )}

          {/* Code */}
          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Code
            </label>
            <input
              name="code"
              value={data.code}
              onChange={handleChange}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
            />
          </div>
          {/* Discount quantity */}
          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Số lượng
            </label>
            <input
              type="number"
              name="discount_qty"
              value={data.discount_qty}
              onChange={handleChange}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
            />
          </div>

          {/* Discount type */}
          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Kiểu giảm
            </label>
            <select
              name="discount_type"
              value={data.discount_type}
              onChange={handleChange}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
            >
              <option value="percent">Phần trăm</option>
              <option value="amount">Số tiền</option>
            </select>
          </div>

          {/* Discount value */}
          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Giá trị giảm
            </label>
            <input
              type="number"
              name="discount_value"
              value={data.discount_value}
              onChange={handleChange}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
            />
          </div>

          {data.discount_type === 'percent' && (
            <div className="flex gap-1 mb-2">
              <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
                Giảm tối đa
              </label>
              <input
                type="number"
                name="discount_max_value"
                value={data.discount_max_value}
                onChange={handleChange}
                className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
              />
            </div>
          )}

          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Đơn hàng tối thiểu
            </label>
            <input
              type="number"
              name="min_order_value"
              value={data.min_order_value}
              onChange={handleChange}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
            />
          </div>

          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Ngày bắt đầu
            </label>
            <input
              type="date"
              name="start_date"
              value={data.start_date}
              onChange={handleChange}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
            />
          </div>

          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Ngày kết thúc
            </label>
            <input
              type="date"
              name="end_date"
              value={data.end_date}
              onChange={handleChange}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
            />
          </div>

          <div className="flex gap-1 mb-2">
            <label className="flex-1 text-[0.65rem] font-medium text-gray-600">
              Trạng thái
            </label>
            <select
              name="status"
              value={data.status}
              onChange={handleChange}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full"
            >
              <option value="active">Hoạt động</option>
              <option value="expired">Hết hạn</option>
              <option value="disabled">Vô hiệu</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 my-4 text-[0.65rem]">
          {item && (
            <>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Xóa
              </button>
              <button
                onClick={handleUpdate}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                {loading ? 'Đang cập nhật...' : 'Cập nhật'}
              </button>
            </>
          )}

          {!item && (
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
              {loading ? 'Đang thêm...' : 'Thêm'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoucherEditModal;
