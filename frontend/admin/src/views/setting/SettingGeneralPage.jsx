import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { generalSettingUpdate } from '../../store/slice/authSlice.js';
// Services
import SettingService from '../../services/setting.service';

const SettingGeneralPage = () => {
  const dispatch = useDispatch();
  const generalSettings = useSelector((state) => state.auth.general);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState(
    generalSettings || {
      user_sitename: '',
      admin_sitename: '',
      seller_sitename: '',
      site_email: '',
      site_phone: '',
      address: '',
      maintenance_mode: false,
      allow_register: false,
      youtube: '',
      facebook: '',
      twitter: '',
      introduction: '',
      copyright: '',
    }
  );

  const handleUpdate = async (data) => {
    try {
      setLoading(true);
      const payload = {
        general: {
          ...data,
        },
      };
      const settingService = new SettingService();
      const response = await settingService.updateSettings(payload);
      if (response.status === 'success') {
        toast.success('Cập nhật cài đặt thành công');
        dispatch(generalSettingUpdate(response.data.general));
      }
    } catch (error) {
      toast.error('Lỗi khi cập nhật cài đặt: ' + error.message);
      console.error('Lỗi khi cập nhật cài đặt: ', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSetting = async () => {
    try {
      setLoading(true);
      const settingService = new SettingService();
      const response = await settingService.getSettings();
      if (response.status === 'success') {
        console.log('Cài đặt đã lấy: ', response);
        setForm(response.data.general);
      } else {
        alert('Lấy cài đặt thất bại: ' + response.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSetting();
  }, []);

  /* =============================
   * HANDLERS
   * ============================= */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  return (
    <div className="px-4 py-4">
      {/* ===== FORM ===== */}
      <div className="bg-white border rounded-xs p-4 space-y-4">
        {/* ===== THÔNG TIN HỆ THỐNG ===== */}
        <div>
          <h3 className="font-medium text-gray-700 mb-2 text-left uppercase">
            Thông tin hệ thống
          </h3>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <label className="block text-gray-500 mb-1 text-left">
                Tên sàn (Khách hàng)
              </label>
              <input
                name="user_sitename"
                value={form.user_sitename}
                onChange={handleChange}
                className="w-full border px-3 py-1 rounded bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-gray-500 mb-1 text-left">
                Số điện thoại
              </label>
              <input
                name="site_phone"
                value={form.site_phone}
                onChange={handleChange}
                className="w-full border px-3 py-1 rounded bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-gray-500 mb-1 text-left">
                Tên hệ thống (Admin)
              </label>
              <input
                name="admin_sitename"
                value={form.admin_sitename}
                onChange={handleChange}
                className="w-full border px-3 py-1 rounded bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-gray-500 mb-1 text-left">
                Email liên hệ
              </label>
              <input
                name="site_email"
                value={form.site_email}
                onChange={handleChange}
                className="w-full border px-3 py-1 rounded bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-gray-500 mb-1 text-left">
                Tên sàn (Cửa hàng)
              </label>
              <input
                name="seller_sitename"
                value={form.seller_sitename}
                onChange={handleChange}
                className="w-full border px-3 py-1 rounded bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-gray-500 mb-1 text-left">
                Địa chỉ
              </label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                className="w-full border px-3 py-1 rounded bg-gray-50"
              />
            </div>
          </div>
        </div>

        {/* ===== CẤU HÌNH VẬN HÀNH ===== */}
      </div>
      <div className="bg-white border rounded-xs p-4 space-y-4 mt-3">
        <h3 className="font-medium text-gray-700 mb-3 text-left uppercase">
          Cài đặt hiển thị
        </h3>
        <div className="space-y-2 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="maintenance_mode"
              checked={form.maintenance_mode}
              onChange={handleChange}
            />
            <span>Bật chế độ bảo trì hệ thống</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="allow_register"
              checked={form.allow_register}
              onChange={handleChange}
            />
            <span>Cho phép người dùng đăng ký mới</span>
          </label>
        </div>
      </div>
      <div className="bg-white border rounded-xs p-4 space-y-4 mt-3 ">
        <h3 className="font-medium text-gray-700 mb-3 text-left uppercase">
          Cài đặt chân trang
        </h3>
        <div className="space-y-2 text-sm grid grid-cols-2 gap-3">
          <div>
            <label className="block text-gray-500 mb-1 text-left">
              Nội dung bản quyền
            </label>
            <input
              name="copyright"
              value={form.copyright}
              onChange={handleChange}
              className="w-full border px-3 py-1 rounded bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-gray-500 mb-1 text-left">
              Giới thiệu{' '}
            </label>
            <input
              name="introduction"
              value={form.introduction}
              onChange={handleChange}
              className="w-full border px-3 py-1 rounded bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-gray-500 mb-1 text-left">
              Facebook
            </label>
            <input
              name="facebook"
              value={form.facebook}
              onChange={handleChange}
              className="w-full border px-3 py-1 rounded bg-gray-50"
            />
          </div>
          <div>
            <label className="block text-gray-500 mb-1 text-left">
              Twitter
            </label>
            <input
              name="twitter"
              value={form.twitter}
              onChange={handleChange}
              className="w-full border px-3 py-1 rounded bg-gray-50"
            />
          </div>
          <div>
            <label className="block text-gray-500 mb-1 text-left">
              Youtube
            </label>
            <input
              name="youtube"
              value={form.youtube}
              onChange={handleChange}
              className="w-full border px-3 py-1 rounded bg-gray-50"
            />
          </div>
        </div>
      </div>
      {/* ===== ACTION ===== */}
      <div className="flex justify-end">
        <button
          onClick={() => handleUpdate(form)}
          disabled={loading}
          className="px-4 py-1 bg-green-500 text-white rounded-xs hover:bg-green-600 disabled:opacity-60"
        >
          {loading ? 'Đang lưu...' : 'Lưu cài đặt'}
        </button>
      </div>
    </div>
  );
};

export default SettingGeneralPage;
