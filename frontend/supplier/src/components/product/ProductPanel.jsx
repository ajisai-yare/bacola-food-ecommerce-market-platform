import React from 'react';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FormatDateForInput } from '../../utils';
// Redux
import { useSelector } from 'react-redux';
// Services
import ProductService from '../../services/product.service';
// Components
import ProductImagesModal from './ProductImagesModal';
// Icons
import { RiLoopLeftFill } from 'react-icons/ri';
import { FaRegPenToSquare } from 'react-icons/fa6';

const ProductPanel = ({ product, categories, onClose, onSuccess }) => {
  const user = useSelector((state) => state.auth.user);
  const [isImagesModalOpen, setIsImagesModalOpen] = useState(false);
  const [item, setItem] = useState({
    name: product?.name || '',
    status: product?.status || '',
    description: product?.description || '',
    price: product?.latest_price || {
      base_price: 0,
      discount_price: 0,
      start_date: null,
      end_date: null,
    },
    category_id: product?.category_id || '',
    images: product?.images || [],
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setItem((prev) => {
      const keys = name.split('.'); // ['price', 'base_price']

      const newState = { ...prev };
      let current = newState;

      // duyệt qua từng cấp và tạo bản sao an toàn
      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        current[key] = { ...current[key] };
        current = current[key];
      }

      // gán giá trị cuối cùng
      current[keys[keys.length - 1]] = value;

      return newState;
    });
  };

  const handleSave = async () => {
    try {
      if (
        product &&
        item.status === 'discontinued' &&
        !window.confirm(
          `Sản phẩm sẽ ngừng kinh doanh. Bạn có chắc chắn muốn tiếp tục?`
        )
      ) {
        return;
      } else if (
        !product &&
        !window.confirm(
          `Tạo sản phẩm mới và cập nhật ảnh cho sản phẩm sau. Bạn có muốn tiếp tục?`
        )
      ) {
        return;
      } else if (
        product &&
        (product.status === 'pending' || product.status === 'rejected') &&
        !window.confirm(
          `Sản phẩm sẽ được gửi duyệt lại. Bạn có chắc chắn muốn tiếp tục?`
        )
      ) {
        return;
      }

      const productService = new ProductService();
      let response;
      if (product && product._id) {
        response = await productService.updateProduct(product._id, item);
      } else {
        response = await productService.createProduct({
          ...item,
          supplier_id: user._id,
        });
      }
      if (response.status === 'success') {
        onSuccess();
      }
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };

  const handleSuccess = () => {
    onClose();
    onSuccess();
  };

  useEffect(() => {
    setItem({
      name: product?.name || '',
      description: product?.description || '',
      price: product?.latest_price || { base_price: 0, discount_price: 0 },
      category: product?.category._id || '',
      status: product?.status || '',
      images: product?.images || [],
    });
  }, [product]);
  return (
    <div className="text-[0.6rem] border rounded-xs bg-gray-50 sticky top-[64px] px-2 ">
      {/* Close Button */}
      <div className="">
        <button
          onClick={() => setIsImagesModalOpen(true)}
          title="Chỉnh sửa hình ảnh"
          className="absolute top-2 right-10 text-gray-600 hover:text-black cursor-pointer"
        >
          <FaRegPenToSquare size={14} />
        </button>
        <button
          onClick={onClose}
          title="Làm mới"
          className="absolute top-2 right-3 text-gray-600 hover:text-black cursor-pointer"
        >
          X
        </button>
      </div>
      <div className="space-y-4">
        {/* IMAGE */}
        {product && product.images.length > 0 ? (
          <div className="flex justify-center mt-6 mb-4 h-25 w-full overflow-hidden">
            <img
              src={
                product?.images?.find((img) => img.is_main)?.image_url ||
                product.images[0].image_url
              }
              alt={product?.name}
              title={
                !product.images.find((img) => img.is_main)
                  ? 'Chưa có hình ảnh chính'
                  : ''
              }
              className={`object-cover ${!product.images.find((img) => img.is_main) ? 'border-1 border-red-600' : ''}`}
            />
          </div>
        ) : (
          <div className="">
            <div className="flex justify-center items-center mt-6 mb-4 h-25 w-full bg-gray-200 text-gray-500">
              Thêm hình ảnh để được phê duyệt nhanh hơn
            </div>
          </div>
        )}

        {/* DETAILS */}
        <div className="">
          <div className="border border-gray-200">
            <div className="flex flex-row items-start gap-2 my-1 px-4">
              <div className="font-semibold text-gray-700 w-1/3 text-left">
                Tên sản phẩm:
              </div>
              <input
                type="text"
                name="name"
                value={item.name}
                onChange={handleInputChange}
                className="border border-gray-300 rounded-xs px-2 py-1  focus:outline-none w-2/3"
              />
            </div>

            <div className="flex flex-row items-start gap-2 my-1 px-4">
              <div className="font-semibold text-gray-700 w-1/3 text-left">
                Giá bán:
              </div>
              <input
                type="text"
                name="price.base_price"
                value={item.price.base_price}
                onChange={handleInputChange}
                className="border border-gray-300 rounded-xs px-2 py-1  focus:outline-none w-2/3"
              />
            </div>
            {product && (
              <div className="flex flex-row items-start justify-between gap-2 my-1 px-4">
                <div className="font-semibold text-gray-700 w-1/3 text-left">
                  Trạng thái:
                </div>
                {item.status === 'pending' ||
                item.status === 'rejected' ||
                item.status === 'approved' ||
                item.status === 'hidden' ? (
                  <div
                    className={`w-2/3  text-left py-1
                    ${
                      item.status === 'pending'
                        ? 'text-blue-600'
                        : item.status === 'rejected'
                          ? 'text-red-600'
                          : item.status === 'approved'
                            ? 'text-green-600'
                            : 'text-gray-600'
                    }
                  `}
                  >
                    {item.status === 'pending'
                      ? 'Chờ phê duyệt'
                      : item.status === 'rejected'
                        ? 'Bị từ chối'
                        : item.status === 'approved'
                          ? 'Đã phê duyệt'
                          : 'Đã ẩn'}
                    {product && product.status === 'approved' ? (
                      <Link
                        to={`/inventory`}
                        className="ml-2 text-orange-600 underline"
                      >
                        Thêm tồn kho để kinh doanh
                      </Link>
                    ) : (
                      ''
                    )}
                  </div>
                ) : (
                  <select
                    name="status"
                    value={item.status}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-xs px-2 py-1 focus:outline-none w-2/3"
                  >
                    <option value="">Chọn trạng thái</option>

                    <option value="available">Đang bán</option>
                    <option value="out_of_stock">Hết hàng</option>
                    <option value="discontinued">Ngừng kinh doanh</option>
                  </select>
                )}
              </div>
            )}
            <div className="flex flex-row items-start gap-2 my-1 px-4">
              <div className="font-semibold text-gray-700 w-1/3 text-left">
                Danh mục:
              </div>
              <select
                name="category_id"
                value={item.category_id}
                onChange={handleInputChange}
                className="border border-gray-300 rounded-xs px-2 py-1 focus:outline-none w-2/3"
              >
                <option value="">Chọn danh mục</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-row items-start gap-2 my-1 px-4">
              <div className="font-semibold text-gray-700 w-1/3 text-left">
                Mô tả sản phẩm:
              </div>
              <textarea
                type="text"
                name="description"
                value={item.description}
                onChange={handleInputChange}
                className="border border-gray-300 rounded-xs focus:outline-none w-2/3 h-20 px-2 py-1"
              />
            </div>
          </div>
          {product &&
            (product.status === 'available' ||
              product.status === 'out_of_stock' ||
              product.status === 'discontinued') && (
              <div
                className={`border border-gray-200 ${item.status === 'discontinued' ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="font-semibold text-gray-700 text-left my-2 uppercase px-4">
                  Chương trình khuyến mãi và giá
                </div>
                <div className="flex flex-row items-start gap-2 my-1 px-4">
                  <div className="font-semibold text-gray-700 w-1/3 text-left">
                    Giá khuyến mãi:
                  </div>
                  <input
                    type="text"
                    name="price.discount_price"
                    value={
                      item.price.discount_price ? item.price.discount_price : ''
                    }
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-xs focus:outline-none w-2/3 px-2 py-1"
                  />
                </div>
                <div className="flex flex-row items-start gap-2 my-1 px-4">
                  <div className="font-semibold text-gray-700 w-1/3 text-left">
                    Ngày bắt đầu:
                  </div>
                  <input
                    type="datetime-local"
                    name="price.start_date"
                    value={FormatDateForInput(item.price.start_date) || ''}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-xs focus:outline-none w-2/3 px-2 py-1"
                  />
                </div>
                <div className="flex flex-row items-start gap-2 my-1 px-4">
                  <div className="font-semibold text-gray-700 w-1/3 text-left">
                    Ngày kết thúc:
                  </div>
                  <input
                    type="datetime-local"
                    name="price.end_date"
                    value={FormatDateForInput(item.price.end_date) || ''}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-xs focus:outline-none w-2/3 px-2 py-1"
                  />
                </div>
              </div>
            )}
        </div>
        <div className="flex justify-end mt-4 px-4">
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-orange-600 text-white rounded-xs hover:bg-orange-700 cursor-pointer"
          >
            {product &&
            (product.status === 'pending' || product.status === 'rejected')
              ? 'Gửi duyệt'
              : 'Lưu'}
          </button>
        </div>
      </div>
      {isImagesModalOpen && (
        <ProductImagesModal
          productId={product?._id}
          images={item.images}
          onClose={() => setIsImagesModalOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
};

export default ProductPanel;
