import React, { useState } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';

const PriceEditModal = ({ item, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    product_id: item ? item.product_id : '',
    base_price: item ? item.base_price : '',
    discount_price: item ? item.discount_price : '',
    start_date: item ? item.start_date : '',
    end_date: item ? item.end_date : '',
    is_active: item ? item.is_active : false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [field]: value,
    }));
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      <div className="relative bg-white p-6 rounded-lg w-lg shadow-xl z-50">
        <h2 className="text-lg text-left font-semibold mb-6">
          {item ? 'Chỉnh sửa giá sản phẩm' : 'Thêm giá sản phẩm'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Info Section */}
          <div className="info-section">
            <div className="flex flex-col gap-1 mb-3">
              <label className="text-left text-xs font-medium text-gray-700">
                Mã sản phẩm
              </label>
              <input
                type="text"
                name="product_id"
                value={formData.product_id}
                onChange={(event) =>
                  handleChange('product_id', event.target.value)
                }
                className="input input-xs w-full border"
                disabled
              />
            </div>
            <div className="flex flex-row gap-3">
              <div className="flex flex-col flex-1 gap-1 mb-3">
                <label className="text-left text-xs font-medium text-gray-700">
                  Giá gốc (VNĐ)
                </label>
                <input
                  type="text"
                  name="base_price"
                  value={formData.base_price}
                  onChange={(event) =>
                    handleChange('base_price', event.target.value)
                  }
                  className="input input-xs w-full border"
                />
              </div>
              <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                <div className="text-xs font-medium text-gray-700">
                  Giá khuyến mãi (VNĐ)
                </div>
                <input
                  type="text"
                  name="discount_price"
                  value={formData.discount_price}
                  onChange={(event) =>
                    handleChange('discount_price', event.target.value)
                  }
                  className="input input-xs w-full border"
                />
              </div>
            </div>
            <div className="flex flex-row gap-3">
              <div className="flex flex-col flex-1 gap-1 mb-3">
                <label className="text-left text-xs font-medium text-gray-700">
                  Ngày áp dụng
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={(event) =>
                    handleChange('start_date', event.target.value)
                  }
                  className="input input-xs w-full border"
                />
              </div>
              <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                <div className="text-xs font-medium text-gray-700">
                  Ngày kết thúc
                </div>
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={(event) =>
                    handleChange('end_date', event.target.value)
                  }
                  className="input input-xs w-full border"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1 mb-3 items-start justify-start">
              <label className="label text-xs font-medium text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={(event) =>
                    handleChange('is_active', event.target.checked)
                  }
                  className="checkbox checkbox-xs checkbox-primary"
                />
                Được áp dụng
              </label>
            </div>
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
              className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            >
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PriceEditModal;
