import { useState } from 'react';
import { Link } from 'react-router-dom';

// Component
import AccountDrawer from '../../components/ui/drawer/AccountDrawer';
import DeleteModal from '../../components/ui/modal/DeleteModal';

const AddressPage = () => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  return (
    <div className="flex flex-row md:gap-4 bg-gray-50">
      <AccountDrawer />
      <div className="size-fit bg-gray-50 flex flex-col justify-center py-5 md:col-span-5">
        <div className="flex flex-col items-between justify-around sm:w-lg md:w-2xl lg:w-3xl bg-white shadow-sm rounded-md py-5 px-8">
          {/* Header */}
          <div className="flex justify-between items-center">
            <span className="text-lg">Những thiết lập riêng tư</span>
          </div>
          <div className="divider"></div>

          {/* Content */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-row justify-between items-center">
              <span>Quên mật khẩu?</span>
              <Link
                to="/reset-password"
                className="btn btn-sm btn-primary ml-4 w-32 text-white"
              >
                Đổi mật khẩu
              </Link>
            </div>
            <div className="flex flex-row justify-between items-center">
              <span>Yêu cầu xóa tài khoản</span>
              <button
                className="btn btn-sm btn-warning ml-4 w-32 text-white"
                onClick={() => setIsDeleteModalOpen(true)}
              >
                Xóa bỏ
              </button>
            </div>
          </div>
        </div>
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onDelete={() => {}}
          itemType={'tài khoản'}
        />
      </div>
    </div>
  );
};

export default AddressPage;
