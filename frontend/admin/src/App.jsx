import { Route, Routes, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Socket
import { initSocket } from './socket/index.js';

import TitleUpdater from './components/common/TitleUpdater';
import AuthLayout from './views/layout/AuthLayout';
import AdminLayout from './views/layout/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

// Pages
import LoginPage from './views/auth/LoginPage';
import ProductManager from './views/product/ProductManager';
import CategoryManager from './views/product/CategoryManager';
import OrderManager from './views/order/OrderManager';
import UserManager from './views/user/UserManager';
import SupplierManager from './views/supplier/SupplierManager';
import ReviewManager from './views/service/ReviewManager.jsx';
import ReportManager from './views/service/ReportManager.jsx';
import VoucherManager from './views/service/VoucherManager.jsx';

import OrderStatisticPage from './views/stastistic/OrderStatisticPage.jsx';
import ProductStatisticPage from './views/stastistic/ProductStatisticPage.jsx';
import UserStatisticPage from './views/stastistic/UserStatisticPage.jsx';

import SettingGeneralPage from './views/setting/SettingGeneralPage.jsx';

const App = () => {
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    if (token) {
      initSocket(token);
    }
  }, [token]);

  return (
    <div className="App min-h-screen">
      <ToastContainer position="bottom-right" autoClose={1500} />
      <TitleUpdater />
      <Routes>
        <Route
          path="/login"
          element={
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          }
        />

        {/* Protected layout */}
        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<ProductManager />} />
          <Route path="/product" element={<ProductManager />} />
          <Route path="/category" element={<CategoryManager />} />
          <Route path="/order" element={<OrderManager />} />
          <Route path="/user" element={<UserManager />} />
          <Route path="/supplier" element={<SupplierManager />} />
          <Route path="/review" element={<ReviewManager />} />
          <Route path="/report" element={<ReportManager />} />
          <Route path="/voucher" element={<VoucherManager />} />
          <Route path="/statistic/order" element={<OrderStatisticPage />} />
          <Route path="/statistic/product" element={<ProductStatisticPage />} />
          <Route path="/statistic/user" element={<UserStatisticPage />} />
          <Route path="/setting/general" element={<SettingGeneralPage />} />
        </Route>
      </Routes>
    </div>
  );
};

export default App;
