import { toast } from 'react-toastify';

// Service
import CategoryService from '../../../services/category.service';
import SupplierService from '../../../services/supplier.service';

const DeleteModal = ({ itemId, isOpen, onClose, onSuccess, itemType }) => {
  if (!isOpen) return null;

  const handleDelete = async () => {
    if (itemType === 'category') {
      const categoryService = new CategoryService();
      const response = await categoryService.deleteCategory(itemId);
      console.log('Delete response:', response);
      if (response.status === 'success') {
        onClose();
        onSuccess();
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    } else if (itemType === 'supplier') {
      const supplierService = new SupplierService();
      const response = await supplierService.deleteSupplier(itemId);
      console.log('Delete response:', response);
      if (response.status === 'success') {
        onClose();
        onSuccess();
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    }
  };
  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      {/* Overlay làm mờ và tối nền */}
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />
      {/* Nội dung modal */}
      <div className="relative bg-white p-8 rounded-lg w-md h-40 shadow-xl z-50 flex flex-col justify-between">
        <h2 className="text-md mb-4 text-left">
          Bạn có chắc muốn xóa{' '}
          {itemType === 'category'
            ? 'danh mục'
            : itemType === 'product'
              ? 'sản phẩm'
              : itemType === 'price'
                ? 'giá sản phẩm'
                : itemType === 'supplier'
                  ? 'nhà cung cấp'
                  : ''}{' '}
          này?
        </h2>
        <div className="flex justify-end space-x-4 ">
          <button className="btn btn-sm w-32 h-10" onClick={onClose}>
            HỦY
          </button>
          <button
            className="btn btn-sm btn-warning w-32 h-10"
            onClick={() => handleDelete()}
          >
            XÓA
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
