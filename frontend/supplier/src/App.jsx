import { Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { initSocket } from './socket';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Common Components
import TitleUpdater from './components/common/TitleUpdater';
import ProtectedRoute from './components/common/ProtectedRoute';
import AuthLayout from '../src/views/layout/AuthLayout.jsx';
import ProtectedLayout from '../src/views/layout/ProtectedLayout.jsx';

// Pages
import LoginPage from './views/auth/LoginPage';
import SignupPage from './views/auth/SignupPage';
import VerifyPage from './views/auth/VerifyPage';
import SettingPage from './views/SettingPage.jsx';

import ProductListPage from './views/product/ProductListPage.jsx';
import InventoryPage from './views/product/InventoryPage.jsx';

import OrderListPage from './views/order/OrderListPage.jsx';
import OrderRefundPage from './views/order/OrderRefundPage.jsx';

import ReportListPage from './views/service/ReportListPage.jsx';
import ReviewListPage from './views/service/ReviewListPage.jsx';

import OrderStatisticsPage from './views/stastistic/OrderStatisticPage.jsx';
import ProductStatisticPage from './views/stastistic/ProductStatisticPage.jsx';
const App = () => {
  const token = useSelector((state) => state.auth.token);
  useEffect(() => {
    if (token) {
      initSocket(token);
    }
  }, [token]);
  return (
    <div className="App min-h-screen">
      <TitleUpdater />

      <Routes>
        {/*-----------------PUBLIC ROUTES------------------*/}
        {/* AUTH */}
        <Route
          path="/login"
          element={
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          }
        />
        <Route
          path="/signup"
          element={
            <AuthLayout>
              <SignupPage />
            </AuthLayout>
          }
        />
        <Route
          path="/verify/:token"
          element={
            <AuthLayout>
              <VerifyPage />
            </AuthLayout>
          }
        />
        {/*-----------------PROTECTED ROUTES------------------*/}

        <Route
          element={
            <ProtectedRoute>
              <ProtectedLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<ProductListPage />} />
          <Route path="/product/list" element={<ProductListPage />} />
          <Route path="/product/inventory" element={<InventoryPage />} />
          <Route path="/order/list" element={<OrderListPage />} />
          <Route path="/order/refund" element={<OrderRefundPage />} />
          <Route path="/report/list" element={<ReportListPage />} />
          <Route path="/review/list" element={<ReviewListPage />} />
          <Route path="/statistic/order" element={<OrderStatisticsPage />} />
          <Route path="/statistic/product" element={<ProductStatisticPage />} />
          <Route path="/setting" element={<SettingPage />} />
        </Route>
      </Routes>

      <ToastContainer position="top-right" autoClose={5000} />
    </div>
  );
};

export default App;
