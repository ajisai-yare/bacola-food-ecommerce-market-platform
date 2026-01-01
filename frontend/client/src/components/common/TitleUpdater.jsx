// TitleUpdater component to update the document title based on the current route
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const routeTitles = {
  '/': 'Bacola - Siêu thị thực phẩm dành cho bạn',
  '/home': 'Bacola - Siêu thị thực phẩm dành cho bạn',
  '/login': 'Đăng nhập - Bacola Market',
  '/signup': 'Đăng ký - Bacola Market',
  '/checkout': 'Thanh toán - Bacola Market',

  '/user': 'Trang cá nhân - Bacola Market',
  '/user/order': 'Đơn hàng của tôi - Bacola Market',
  '/user/account': 'Tài khoản của tôi - Bacola Market',
  '/user/account/profile': 'Hồ sơ cá nhân - Bacola Market',
  '/user/account/address': 'Địa chỉ của tôi - Bacola Market',
  '/user/setting/privacy': 'Bảo mật & Riêng tư - Bacola Market',
  '/product': 'Sản phẩm - Bacola Market',
  '/blog': 'Blog - Bacola Market',
  '/contact': 'Liên hệ - Bacola Market',

  '/product/thit-hai-san': 'Thịt & Hải sản - Bacola Market',
  '/product/banh-keo': 'Bánh kẹo - Bacola Market',
  '/product/do-uong': 'Đồ uống - Bacola Market',
  '/product/trai-cay-rau-cu': 'Trái cây & Rau củ - Bacola Market',
  '/product/banh-mi-do-nuong': 'Bánh mì & Đồ nướng - Bacola Market',
  '/product/sua-an-sang': 'Sữa & Ăn sáng - Bacola Market',
  '/product/thuc-pham-dong-lanh': 'Thực phẩm đông lạnh - Bacola Market',
  '/product/gao-do-kho': 'Gạo & Đồ khô - Bacola Market',
};

const routePatterns = [
  { pattern: /^\/checkout\/[^/]+$/, title: 'Thanh toán - Bacola Market' },
  { pattern: /^\/product\/[^/]+$/, title: 'Sản phẩm - Bacola Market' },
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

      document.title = `Tìm kiếm: ${decodedKeyword} - Bacola Market`;
      return;
    }

    if (pathname.startsWith('/user/order')) {
      document.title = 'Chi tiết đơn hàng - Bacola Market';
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
