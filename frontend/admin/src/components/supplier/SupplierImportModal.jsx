import React, { useState } from 'react';
import { toast } from 'react-toastify';
import SupplierService from '../../services/supplier.service';

const SupplierImportModal = ({ onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const supplierService = new SupplierService();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Vui lòng chọn file .json hoặc .xlsx!');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await supplierService.importSuppliers(formData);
      if (res.status === 'success') {
        toast.success(res.message);
        onSuccess(); // reload lại table
        onClose();
      } else {
        toast.error(res.message || 'Lỗi khi import dữ liệu!');
      }
    } catch (err) {
      console.error(err);
      toast.error('Đã xảy ra lỗi khi import dữ liệu!');
    }
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      <div className="relative bg-white p-6 rounded-lg w-sm shadow-xl z-50">
        <h3 className="text-lg font-semibold mb-4 text-left">
          Import dữ liệu nhà cung cấp
        </h3>
        <input
          type="file"
          accept=".json, .xlsx"
          multiple={false}
          onChange={handleFileChange}
          className="file-input w-full"
        />
        <div className="flex justify-end mt-4 gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 cursor-pointer"
          >
            Hủy
          </button>
          <button
            onClick={handleUpload}
            className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 cursor-pointer"
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};

export default SupplierImportModal;
