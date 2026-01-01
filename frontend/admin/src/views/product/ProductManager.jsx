import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
// Icons
import { LuInfo, LuArrowRight, LuArrowLeft, LuPlus } from 'react-icons/lu';
import { RiLoopLeftLine } from 'react-icons/ri';

// Components
import ProductEditModal from '../../components/product/ProductEditModal';

// Service
import ProductService from '../../services/product.service';

const ProductManager = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const searchTerm = searchParams.get('search') || '';
  const orderBy = searchParams.get('order_by') || '';
  const orderDirection = searchParams.get('order_direction') || '';
  const limitPerPage = searchParams.get('limit') || 0;
  const status = searchParams.get('status') || '';

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
  });

  const handleFilterChange = (key, value) => {
    const params = new URLSearchParams(searchParams);

    if (value === undefined || value === null || value === '' || value === 0) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.set('page', 1);
    setSearchParams(params);
  };

  const handleRefresh = () => {
    if ([...searchParams].length === 0) {
      fetchItems(1, '');
    } else {
      setSearchParams({});
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    const params = new URLSearchParams(searchParams);

    if (value) params.set('search', value);
    else params.delete('search');

    params.set('page', 1);
    setSearchParams(params);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchItems(newPage, searchTerm);
    }
  };

  const getVisiblePages = () => {
    const total = pagination.totalPages;
    const current = pagination.currentPage;

    if (total <= 3) return [...Array(total)].map((_, i) => i + 1);

    if (current === 1) return [1, 2, 3];

    if (current === total) return [total - 2, total - 1, total];

    return [current - 1, current, current + 1];
  };

  const handleOpenModal = (editedItem) => {
    editedItem ? setEditItem(editedItem) : setEditItem(null);
    setIsModalOpen(true);
  };

  const fetchItems = async (page, search) => {
    try {
      setLoading(true);
      const params = Object.fromEntries([...searchParams]);
      const productService = new ProductService();
      const response = await productService.getAllProducts({
        ...params,
        page,
        search,
      });
      if (response.status === 'success') {
        setItems(response.data.products);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Lỗi khi tải sản phẩm:', error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(1, searchTerm);
  }, [searchParams]);
  return (
    <div className="supplier-manager bg-gray-50 px-3 py-2 min-h-screen ">
      <div className="flex justify-between items-start gap-3">
        <div className="text-xl font-semibold text-green-700 ">
          Quản lý sản phẩm
        </div>
        {/*Search Bar */}
        <div className="flex rounded-md overflow-hidden">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên..."
            className="bg-white w-80 h-8 border border-gray-200 rounded-md p-2 focus:outline-none text-[0.65rem]"
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>
      </div>
      <div className="divider m-0"></div>
      <div className="flex justify-start items-center mb-2 gap-2">
        <div className="flex items-center gap-2">
          {/*Sort By Dropdown - Placeholder */}
          <div className="relative inline-block">
            <fieldset className="fieldset">
              <select
                value={orderBy}
                className="select select-primary py-0 max-h-7  text-[0.65rem]"
                onChange={(e) => handleFilterChange('order_by', e.target.value)}
              >
                <option value="" className=" text-[0.65rem]" disabled>
                  Sắp xếp
                </option>
                <option value="name" className="text-[0.65rem]">
                  Tên
                </option>
                <option value="stock_qty" className=" text-[0.65rem]">
                  Tồn kho
                </option>
                <option value="sold_qty" className=" text-[0.65rem]">
                  Đã bán
                </option>
                <option value="status" className=" text-[0.65rem]">
                  Trạng thái
                </option>
                <option value="created_at" className=" text-[0.65rem]">
                  Ngày tạo
                </option>
              </select>
            </fieldset>
          </div>
          {/* Order Direction Dropdown - Placeholder */}
          <div className="relative inline-block">
            <fieldset className="fieldset">
              <select
                value={orderDirection}
                className="select select-primary py-0 max-h-7  text-[0.65rem]"
                onChange={(e) =>
                  handleFilterChange('order_direction', e.target.value)
                }
              >
                <option value="" className=" text-[0.65rem]" disabled>
                  Chiều
                </option>
                <option value="asc" className="text-[0.65rem]">
                  Tăng dần
                </option>
                <option value="desc" className=" text-[0.65rem]">
                  Giảm dần
                </option>
              </select>
            </fieldset>
          </div>
          {/* LimitPerPage Dropdown - Placeholder */}
          <div className="relative inline-block">
            <fieldset className="fieldset">
              <select
                value={limitPerPage}
                className="select select-primary py-0 max-h-7  text-[0.65rem]"
                onChange={(e) => handleFilterChange('limit', e.target.value)}
              >
                <option value="0" className=" text-[0.65rem]" disabled>
                  Hiển thị
                </option>
                <option value="10" className="text-[0.65rem]">
                  10
                </option>
                <option value="20" className=" text-[0.65rem]">
                  20
                </option>
                <option value="50" className=" text-[0.65rem]">
                  50
                </option>
                <option value="100" className=" text-[0.65rem]">
                  100
                </option>
              </select>
            </fieldset>
          </div>
          {/* Filter Dropdown - Placeholder */}
          <div className="relative inline-block">
            <fieldset className="fieldset">
              <select
                value={status}
                className="select select-primary py-0 max-h-7  text-[0.65rem]"
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="" className=" text-[0.65rem]">
                  Bộ lọc
                </option>
                <option value="pending" className="text-[0.65rem]">
                  Chờ duyệt
                </option>
                <option value="approved" className=" text-[0.65rem]">
                  Đã duyệt
                </option>
                <option value="rejected" className=" text-[0.65rem]">
                  Từ chối
                </option>
                <option value="available" className="text-[0.65rem]">
                  Còn hàng
                </option>
                <option value="out_of_stock" className=" text-[0.65rem]">
                  Hết hàng
                </option>
                <option value="discontinued" className=" text-[0.65rem]">
                  Ngừng bán
                </option>
                <option value="hidden" className=" text-[0.65rem]">
                  Ẩn
                </option>
              </select>
            </fieldset>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <RiLoopLeftLine
            title="Làm mới"
            onClick={!loading ? handleRefresh : undefined}
            className={`
                text-xl
                ${loading ? 'text-green-700 animate-spin cursor-not-allowed' : 'cursor-pointer hover:text-green-700'}
              `}
          />
        </div>
      </div>
      {/* Table */}
      <div>
        <table className="w-full table-fixed border-collapse shadow-sm text-[0.65rem]">
          <thead className="bg-green-100 ">
            <tr>
              <th className="w-[5%] py-2 px-1 text-center">STT</th>
              <th className="w-[14%] py-2 px-1 text-left">ID sản phấm</th>
              <th className="w-[5%] py-2 px-1 text-left">Ảnh</th>
              <th className="w-[14%] py-2 px-1 text-left">Tên sản phấm</th>
              <th className="w-[8%] py-2 px-1 text-left">Tồn kho</th>
              <th className="w-[14%] py-2 px-1 text-left">Trạng thái</th>
              <th className="w-[14%] py-2 px-1 text-left">ID danh mục</th>
              <th className="w-[14%] py-2 px-1 text-left">ID nhà cung cấp</th>
              <th className="py-2 px-1 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {loading.status === 'loading' ? (
              <tr>
                <td colSpan={7} className="text-center">
                  <span className="loading loading-dots loading-md py-4"></span>
                </td>
              </tr>
            ) : loading.status === 'error' ? (
              <tr>
                <td
                  colSpan={7}
                  className="text-center py-4 text-red-500 text-sm"
                >
                  {loading.message}
                </td>
              </tr>
            ) : loading.status === 'success' && items.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-4 text-gray-500">
                  {loading.message}
                </td>
              </tr>
            ) : (
              items.map((item, index) => (
                <tr
                  key={item._id}
                  className={`border-b hover:bg-gray-50 transition text-left
                    ${
                      item?.inventory?.stock_qty <=
                        item?.inventory?.threshold ||
                      item?.inventory?.stock_qty - item?.inventory?.reserved <=
                        item?.inventory?.threshold ||
                      item?.status === 'out_of_stock' ||
                      !item?.inventory
                        ? 'bg-red-50'
                        : item?.status === 'discontinued'
                          ? 'bg-gray-100'
                          : item?.status === 'hidden'
                            ? 'bg-yellow-50'
                            : ''
                    }
                    `}
                >
                  <td className="py-2 px-1 text-center">
                    {Number.isFinite(pagination.currentPage)
                      ? (pagination.currentPage - 1) * limitPerPage + index + 1
                      : index + 1}
                  </td>
                  <td className="py-2 px-1 truncate">{item._id}</td>
                  <td className="py-2 px-1 truncate">
                    {item.images && item.images.length > 0 ? (
                      <img
                        src={
                          item.images && item.images.length > 0
                            ? item.images.find((img) => img.is_main)?.image_url
                            : ''
                        }
                        alt={item.name}
                        className="w-6 h-6 object-cover inline-block mr-2 rounded"
                      />
                    ) : (
                      <div className="skeleton w-6 h-6 bg-gray-200 p-1"></div>
                    )}
                  </td>
                  <td className="py-2 px-1 truncate">{item.name}</td>
                  <td className="py-2 px-1 truncate">{item.stock_qty}</td>
                  <td className="py-2 px-1 truncate">
                    {item.status === 'available' ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full">
                        Còn hàng
                      </span>
                    ) : item.status === 'out_of_stock' ? (
                      <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full">
                        Hết hàng
                      </span>
                    ) : item.status === 'discontinued' ? (
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full">
                        Ngừng kinh doanh
                      </span>
                    ) : item.status === 'hidden' ? (
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full">
                        Ẩn
                      </span>
                    ) : item.status === 'pending' ? (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                        Chờ duyệt
                      </span>
                    ) : item.status === 'approved' ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full">
                        Đã duyệt
                      </span>
                    ) : item.status === 'rejected' ? (
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full">
                        Từ chối
                      </span>
                    ) : (
                      ''
                    )}
                  </td>
                  <td className="py-2 px-1 truncate">{item.category?.name}</td>
                  <td className="py-2 px-1 truncate">
                    {item.supplier?.display_name}
                  </td>
                  <td className="py-2 px-1 text-center">
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="cursor-pointer mx-2 hover:text-green-700"
                    >
                      <LuInfo />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="join my-5 flex justify-center">
            <button
              className="join-item btn btn-xs"
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
            >
              <LuArrowLeft />
            </button>

            {getVisiblePages().map((page) => (
              <button
                key={page}
                className={`join-item btn btn-xs ${
                  pagination.currentPage === page
                    ? 'btn-active bg-green-400 text-gray-200'
                    : ''
                }`}
                onClick={() => handlePageChange(page)}
              >
                {page}
              </button>
            ))}

            <button
              className="join-item btn btn-xs"
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
            >
              <LuArrowRight />
            </button>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <ProductEditModal
          key={editItem ? editItem._id : 'new'}
          item={editItem}
          onSuccess={handleRefresh}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};

export default ProductManager;
