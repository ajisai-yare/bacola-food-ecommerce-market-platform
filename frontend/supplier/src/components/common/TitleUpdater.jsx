// TitleUpdater component to update the document title based on the current route
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const routeTitles = {
  '/': 'Trang quản lý dành cho người bán - Bacola for Seller',
  '/home': 'Trang quản lý dành cho người bán - Bacola for Seller',
  '/login': 'Đăng nhập người bán - Bacola for Seller',
  '/signup': 'Đăng ký người bán - Bacola for Seller',
  '/product/list': 'Quản lý sản phẩm - Bacola for Seller',
  '/product/inventory': 'Kho hàng - Bacola for Seller',
  '/product/overview': 'Tổng quan sản phẩm - Bacola for Seller',
  '/order/overview': 'Tổng quan đơn hàng - Bacola for Seller',
  '/order/list': 'Quản lý đơn hàng - Bacola for Seller',
  '/order/refund': 'Trả hàng hoàn tiền - Bacola for Seller',
  '/report/list': 'Quản lý tố cáo - Bacola for Seller',
  '/review/list': 'Quản lý đánh giá - Bacola for Seller',
  '/statistic/order': 'Thống kê đơn hàng - Bacola for Seller',
  '/statistic/product': 'Thống kê sản phẩm - Bacola for Seller',
  '/setting': 'Cài đặt cửa hàng - Bacola for Seller',
};

const routePatterns = [
  { pattern: /^\/checkout\/[^/]+$/, title: 'Thanh toán' },
  { pattern: /^\/product\/[^/]+$/, title: 'Sản phẩm' },
];

const TitleUpdater = () => {
  const location = useLocation();

  useEffect(() => {
    const pathname = location.pathname;

    // 👉 1. ĐẶC BIỆT: Route /search?keyword=...
    if (pathname === '/search') {
      const params = new URLSearchParams(location.search);
      const rawKeyword = params.get('keyword') || '';
      const decodedKeyword = decodeURIComponent(rawKeyword);

      document.title = `Tìm kiếm: ${decodedKeyword}`;
      return;
    }

    if (pathname.startsWith('/user/order')) {
      document.title = 'Chi tiết đơn hàng';
      return;
    }
    // 👉 2. Route match tĩnh
    let title = routeTitles[pathname];

    // 👉 3. Nếu không match tĩnh → kiểm tra dynamic route
    if (!title) {
      for (const route of routePatterns) {
        if (route.pattern.test(pathname)) {
          title = route.title;
          break;
        }
      }
    }

    // 👉 4. Mặc định nếu không khớp gì
    document.title = title || 'Lỗi - Không tìm thấy trang';
  }, [location.pathname, location.search]);

  return null;
};

export default TitleUpdater;
