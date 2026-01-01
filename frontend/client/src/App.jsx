import { Route, Routes, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { initSocket } from './socket';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Common Components
import TitleUpdater from './components/common/TitleUpdater';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicRoute from './components/common/PublicRoute';
import UserLayout from './views/layout/UserLayout.jsx';
import PublicLayout from './views/layout/PublicLayout.jsx';

// Layout
import Header from './views/partials/Header';
import Footer from './views/partials/Footer';

// Pages
import Homepage from './views/Homepage';
import LoginPage from './views/auth/LoginPage';
import SignupPage from './views/auth/SignupPage';
import VerifyPage from './views/auth/VerifyPage';

import ProfilePage from './views/account/ProfilePage';
import AddressPage from './views/account/AddressPage';
import PrivacyPage from './views/auth/PrivacyPage';

import ProductPage from './views/ProductPage';
import ProductDetailPage from './views/product/ProductDetailPage.jsx';

import CheckoutPage from './views/CheckoutPage';
import PurchasePage from './views/purchase/PurchasePage';
import OrderDetailPage from './views/purchase/OrderDetailPage.jsx';

const App = () => {
  const token = useSelector((state) => state.auth.token);
  useEffect(() => {
    if (token) {
      initSocket(token);
    }
  }, [token]);
  return (
    <div className="App min-h-screen">
      <Header />
      <TitleUpdater />

      <Routes>
        {/* HOME */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <Homepage />
            </PublicLayout>
          }
        />
        <Route
          path="/home"
          element={
            <PublicLayout>
              <Homepage />
            </PublicLayout>
          }
        />

        {/* PRODUCT LIST */}
        <Route
          path="/search"
          element={
            <PublicLayout>
              <ProductPage />
            </PublicLayout>
          }
        />
        <Route
          path="/product"
          element={
            <PublicLayout>
              <ProductPage />
            </PublicLayout>
          }
        />
        <Route
          path="/:group"
          element={
            <PublicLayout>
              <ProductPage />
            </PublicLayout>
          }
        />
        <Route
          path="/:group/:category"
          element={
            <PublicLayout>
              <ProductPage />
            </PublicLayout>
          }
        />

        {/* PRODUCT DETAIL */}
        <Route
          path="/product/:productId"
          element={
            <PublicLayout>
              <ProductDetailPage />
            </PublicLayout>
          }
        />
        {/* AUTH */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <SignupPage />
            </PublicRoute>
          }
        />
        <Route path="/verify/:token" element={<VerifyPage />} />

        {/* ACCOUNT */}
        <Route
          path="/user/account"
          element={<Navigate to="/user/account/profile" />}
        />

        <Route
          path="/user/account/profile"
          element={
            <ProtectedRoute>
              <UserLayout>
                <ProfilePage />
              </UserLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/account/address"
          element={
            <ProtectedRoute>
              <UserLayout>
                <AddressPage />
              </UserLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/setting/privacy"
          element={
            <ProtectedRoute>
              <UserLayout>
                <PrivacyPage />
              </UserLayout>
            </ProtectedRoute>
          }
        />

        {/* PURCHASE + ORDERS */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/order"
          element={
            <ProtectedRoute>
              <UserLayout>
                <PurchasePage />
              </UserLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/order/:orderId"
          element={
            <ProtectedRoute>
              <UserLayout>
                <OrderDetailPage />
              </UserLayout>
            </ProtectedRoute>
          }
        />
      </Routes>

      <Footer />

      <ToastContainer position="top-right" autoClose={5000} />
    </div>
  );
};

export default App;
