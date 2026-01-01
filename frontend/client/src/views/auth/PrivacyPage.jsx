import { useState } from 'react';
import { Link } from 'react-router-dom';

// Component
import AccountDrawer from '../../components/ui/drawer/AccountDrawer';
import DeleteModal from '../../components/ui/modal/DeleteModal';

const AddressPage = () => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  return (
    <div className="flex flex-row md:gap-4 px-20">
      <div className="size-fit bg-white flex flex-col justify-center py-5 md:col-span-5">
        <div className="flex flex-col items-start justify-around sm:w-lg md:w-2xl  bg-white shadow-sm rounded-xs py-3 px-8">
          {/* Header */}
          <div className="flex justify-between items-center">
            <span className="text-md">Những thiết lập riêng tư</span>
          </div>
          <div className="divider"></div>

          {/* Content */}
          <div className="w-full flex flex-col gap-4 text-xs">
            <div className="flex flex-row justify-between items-center">
              <span>Quên mật khẩu?</span>
              <Link
                to="/reset-password"
                className="w-32 text-white bg-sky-500 hover:bg-sky-600 cursor-pointer text-center py-2 rounded-xs"
              >
                Đổi mật khẩu
              </Link>
            </div>
            <div className="flex flex-row justify-between items-center">
              <span>Yêu cầu xóa tài khoản</span>
              <button
                className="w-32 text-white bg-red-500 hover:bg-red-600 cursor-pointer text-center py-2 rounded-xs"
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
