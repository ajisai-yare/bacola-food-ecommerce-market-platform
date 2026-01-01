import React, { useState } from 'react';
import { toast } from 'react-toastify';
// Components
import ProductImageCarousel from './ProductImageCarousel';
// Services
import ProductService from '../../services/product.service';

const ProductEditModal = ({ item, onSuccess, onClose }) => {
  const [loading, setLoading] = useState(false);

  const handleUpdateStatus = async (newStatus) => {
    if (
      !window.confirm(
        'Bạn có chắc chắn muốn cập nhật trạng thái sản phẩm này không?'
      )
    )
      return;
    try {
      setLoading(true);
      const productService = new ProductService();
      const response = await productService.updateProductStatus(
        item._id,
        newStatus
      );
      if (response.status === 'success') {
        toast.success('Cập nhật trạng thái sản phẩm thành công');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.log('Lỗi cập nhật trạng thái sản phẩm:', error);
      toast.error('Cập nhật trạng thái sản phẩm thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      <div className="relative bg-white py-3 px-4 rounded-lg w-lg shadow-xl z-50 h-fit max-h-[96vh] flex flex-col">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-lg text-left font-semibold">
            {item && item.status !== 'pending'
              ? 'Chỉnh sửa thông tin sản phẩm'
              : item && item.status === 'pending'
                ? 'Phê duyệt sản phẩm'
                : 'Chi tiết sản phẩm'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 cursor-pointer"
          >
            x
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2">
          <div className="mb-2">
            <ProductImageCarousel images={item ? item.images : []} />
          </div>
          <div className={`flex flex-row gap-1 mb-2 ${!item ? 'hidden' : ''}`}>
            <label className="flex-1 text-left text-[0.65rem] font-medium text-gray-600">
              ID
            </label>
            <input
              type="text"
              name="_id"
              value={item?._id}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full cursor-not-allowed bg-gray-100"
              disabled
            />
          </div>
          <div className="flex flex-row gap-1 mb-2">
            <label className="flex-1 text-left text-[0.65rem] font-medium text-gray-600">
              Tên sản phẩm
            </label>
            <input
              type="text"
              name="name"
              value={item?.name}
              disabled
              className={`flex-3 border px-2 py-1 text-[0.65rem] w-full bg-gray-100 cursor-not-allowed`}
            />
          </div>
          <div className="flex flex-row gap-1 mb-2">
            <label className="flex-1 text-left text-[0.65rem] font-medium text-gray-600">
              Mô tả sản phẩm
            </label>
            <textarea
              name="description"
              value={item?.description}
              className={`flex-3 border px-2 py-1 text-[0.65rem] w-full h-15 resize-none bg-gray-100 cursor-not-allowed`}
              disabled
            ></textarea>
          </div>
          <div className="flex flex-row gap-1 mb-2 items-start justify-start text-[0.65rem] text-left">
            <label className="flex-1 font-medium text-gray-600">Danh mục</label>
            <input
              type="text"
              name="category"
              value={item?.category.name}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full cursor-not-allowed bg-gray-100"
              disabled
            />
          </div>
          <div className="flex flex-row gap-1 mb-2 items-start justify-start text-[0.65rem]  text-left">
            <label className="flex-1 font-medium text-gray-600">Cửa hàng</label>
            <input
              type="text"
              name="display_name"
              value={item?.supplier?.display_name}
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full cursor-not-allowed bg-gray-100"
              disabled
            />
          </div>

          <div className="flex-1 flex flex-row gap-1 mb-2 items-start justify-start text-[0.65rem] text-left">
            <div className="flex-1 text-gray-600">Trạng thái</div>
            <input
              type="text"
              name="status"
              value={
                item?.status === 'pending'
                  ? 'Chờ duyệt'
                  : item?.status === 'available'
                    ? 'Còn hàng'
                    : item?.status === 'out_of_stock'
                      ? 'Hết hàng'
                      : item?.status === 'discontinued'
                        ? 'Ngừng kinh doanh'
                        : item?.status === 'hidden'
                          ? 'Ẩn'
                          : item?.status === 'rejected'
                            ? 'Từ chối'
                            : ''
              }
              className="flex-3 border px-2 py-1 text-[0.65rem] w-full cursor-not-allowed bg-gray-100"
              disabled
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 my-4 text-[0.65rem]">
          {item?.status === 'pending' ? (
            <div className="flex flex-row justify-end gap-2">
              <button
                type="button"
                onClick={() => handleUpdateStatus('rejected')}
                className={`px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600 cursor-pointer
                ${loading ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
              >
                Từ chối duyệt
              </button>
              <button
                type="button"
                onClick={() => handleUpdateStatus('approved')}
                className="px-4 py-2 rounded bg-green-500 text-white hover:bg-green-600 cursor-pointer"
              >
                Duyệt sản phẩm
              </button>
            </div>
          ) : item.status === 'hidden' ? (
            <button
              type="button"
              onClick={() => handleUpdateStatus('available')}
              className="px-4 py-2 rounded bg-green-500 text-white hover:bg-green-600 cursor-pointer"
            >
              Hiển sản phẩm
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleUpdateStatus('hidden')}
              className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600 cursor-pointer"
            >
              Ẩn sản phẩm
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductEditModal;
