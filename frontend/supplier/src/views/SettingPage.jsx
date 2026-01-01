import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
// Services
import SupplierService from '../services/supplier.service.js';

const SettingPage = () => {
  const user = useSelector((state) => state.auth.user);
  const [shopInfo, setShopInfo] = useState({});
  const [logoPreview, setLogoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const fetchShopInfo = async () => {
    try {
      const supplierService = new SupplierService();
      const response = await supplierService.getSupplier(user._id);
      if (response.status === 'success') {
        setShopInfo(response.data.supplier);

        if (response.data.supplier.logo) {
          setLogoPreview(response.data.supplier.logo.image_url);
        }
      }
    } catch (error) {
      toast.error('Lỗi khi tải thông tin gian hàng');
      console.error(error);
    }
  };

  useEffect(() => {
    fetchShopInfo();
  }, []);

  /* ================= LOGO UPLOAD (AUTO) ================= */
  const handleLogoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Preview trước
    setLogoPreview(URL.createObjectURL(file));

    try {
      setUploadingLogo(true);
      const supplierService = new SupplierService();

      const formData = new FormData();
      formData.append('avatar', file);

      const response = await supplierService.uploadLogo(user._id, formData);

      if (response.status === 'success') {
        toast.success('Cập nhật logo thành công');
        fetchShopInfo();
      }
    } catch (error) {
      toast.error('Cập nhật logo thất bại');
      console.error(error);
    } finally {
      setUploadingLogo(false);
    }
  };

  /* ================= SAVE (NO LOGO) ================= */
  const handleSave = async () => {
    try {
      setLoading(true);
      const supplierService = new SupplierService();

      const payload = {
        display_name: shopInfo.display_name,
        address: shopInfo.address,
        contact_phone: shopInfo.contact_phone,
        description: shopInfo.description,
      };

      const response = await supplierService.updateSupplier(user._id, payload);

      if (response.status === 'success') {
        toast.success('Lưu thay đổi thành công');
        fetchShopInfo();
      }
    } catch (error) {
      toast.error('Lưu thay đổi thất bại');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-6 space-y-6 max-w-xl flex flex-col text-left">
      <h2 className="text-lg font-semibold text-gray-700">Cài đặt gian hàng</h2>

      <SettingCard>
        <div className="space-y-3">
          {/* Tên shop */}
          <div className="flex gap-2">
            <label className="flex-1 text-xs text-gray-600">Tên shop</label>
            <input
              type="text"
              value={shopInfo.display_name || ''}
              onChange={(e) =>
                setShopInfo({ ...shopInfo, display_name: e.target.value })
              }
              className="flex-2 border px-2 py-1 rounded w-full"
            />
          </div>

          {/* Địa chỉ */}
          <div className="flex gap-2">
            <label className="flex-1 text-xs text-gray-600">Địa chỉ</label>
            <input
              type="text"
              value={shopInfo.address || ''}
              onChange={(e) =>
                setShopInfo({ ...shopInfo, address: e.target.value })
              }
              className="flex-2 border px-2 py-1 rounded w-full"
            />
          </div>

          {/* SĐT */}
          <div className="flex gap-2">
            <label className="flex-1 text-xs text-gray-600">
              Số điện thoại
            </label>
            <input
              type="text"
              value={shopInfo.contact_phone || ''}
              onChange={(e) =>
                setShopInfo({
                  ...shopInfo,
                  contact_phone: e.target.value,
                })
              }
              className="flex-2 border px-2 py-1 rounded w-full"
            />
          </div>

          {/* Mô tả */}
          <div>
            <label className="block text-xs text-gray-600 mb-1">Mô tả</label>
            <textarea
              value={shopInfo.description || ''}
              onChange={(e) =>
                setShopInfo({ ...shopInfo, description: e.target.value })
              }
              className="w-full border px-2 py-1 rounded"
            />
          </div>

          {/* Logo */}
          <div>
            <label className="block text-xs text-gray-600 mb-1">Logo</label>

            <div className="flex items-center gap-4">
              <div className="w-15 h-15 rounded border bg-gray-50 overflow-hidden flex items-center justify-center">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo"
                    className={`w-full h-full object-contain ${
                      uploadingLogo ? 'opacity-50' : ''
                    }`}
                  />
                ) : (
                  <div className="skeleton w-full h-full" />
                )}
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                disabled={uploadingLogo}
                className="text-xs"
              />
            </div>
          </div>
        </div>
      </SettingCard>

      {/* ACTION */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={loading}
          className="
            px-4 py-2 rounded text-white text-sm
            bg-orange-500 hover:bg-orange-600
            disabled:opacity-60 disabled:cursor-not-allowed
          "
        >
          {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </div>
    </div>
  );
};

/* ================== SUB COMPONENT ================== */
const SettingCard = ({ children }) => (
  <div className="border rounded-xs bg-white p-4 shadow-sm text-xs">
    {children}
  </div>
);

export default SettingPage;
