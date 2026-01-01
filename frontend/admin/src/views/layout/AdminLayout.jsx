import { Outlet } from 'react-router-dom';

import MainDrawer from '../../components/common/MainDrawer';
import Header from '../partials/Header.jsx';

const AdminLayout = () => {
  return (
    <div className="admin-layout min-h-screen flex flex-col">
      <Header />
      <div className="flex flex-row">
        <MainDrawer />
        <div className="flex-1 main-content">
          <Outlet /> {/* Route con render vào đây */}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
