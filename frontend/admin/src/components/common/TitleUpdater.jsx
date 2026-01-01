// TitleUpdater component to update the document title based on the current route
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const routeTitles = {
  '/': 'Quản trị hệ thống',
  '/home': 'Quản trị hệ thống',
  '/login': 'Đăng nhập',
  '/signup': 'Đăng ký',
  '/verify/:token': 'Xác thực tài khoản',
  '/dashboard-product': 'Tổng quan sản phẩm',
  '/product': 'Quản lý sản phẩm',
  '/category': 'Quản lý danh mục',
  '/price': 'Quản lý giá sản phẩm',
  '/dashboard-order': 'Tổng quan đơn hàng',
  '/order': 'Quản lý đơn hàng',
  '/user': 'Quản lý người dùng',
  '/supplier': 'Quản lý nhà cung cấp',
  '/voucher': 'Quản lý mã giảm giá',
  '/report': 'Quản lý báo cáo',
  '/review': 'Quản lý đánh giá',
  '/statistic/user': 'Thống kê người dùng',
  '/statistic/product': 'Thống kê sản phẩm',
  '/statistic/order': 'Thống kê đơn hàng',
  '/setting/general': 'Cài đặt chung',
};

const TitleUpdater = () => {
  const location = useLocation();
  useEffect(() => {
    const title =
      routeTitles[location.pathname] || 'Lỗi - Không tìm thấy trang';
    document.title = title;
  }, [location.pathname]);
  return null;
};

export default TitleUpdater;
