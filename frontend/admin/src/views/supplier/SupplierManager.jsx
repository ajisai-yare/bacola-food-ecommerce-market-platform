import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
// Icons
import {
  LuFilePen,
  LuTrash2,
  LuArrowRight,
  LuArrowLeft,
  LuPlus,
  LuInfo,
} from 'react-icons/lu';
import { RiLoopLeftLine } from 'react-icons/ri';

// Components
import SupplierEditModal from '../../components/supplier/SupplierEditModal.jsx';
// Service
import SupplierService from '../../services/supplier.service';

const SupplierManager = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isApproveModel, setIsApproveModel] = useState(false);
  const searchTerm = searchParams.get('search') || '';
  const limitPerPage = searchParams.get('limit') || 10;
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
  });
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

  const handleSearchChange = (e) => {
    const value = e.target.value;
    const params = new URLSearchParams(searchParams);

    if (value) params.set('search', value);
    else params.delete('search');

    params.set('page', 1);
    setSearchParams(params);
  };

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

  const handleOpenAddModal = () => {
    setSelectedItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item, isApprove) => {
    setSelectedItem(item);
    setIsModalOpen(true);
    setIsApproveModel(isApprove);
  };

  const handleDelete = async (itemId) => {
    try {
      if (!window.confirm('Bạn có chắc chắn muốn xóa cửa hàng này không?')) {
        return;
      }
      const supplierService = new SupplierService();
      const response = await supplierService.deleteSupplier(itemId);
      if (response.status === 'success') {
        toast.success('Xóa cửa hàng thành công');
        fetchItems(pagination.currentPage, searchTerm);
      } else {
        toast.error('Xóa cửa hàng thất bại');
      }
    } catch (error) {
      toast.error('Đã có lỗi xảy ra khi xóa cửa hàng');
      console.error('Lỗi khi xóa cửa hàng:', error);
    }
  };

  const handleRefesh = () => {
    setSearchParams({});
    fetchItems(1, '');
  };

  const handleAprrove = async (itemId) => {
    try {
      setLoading(true);
      const supplierService = new SupplierService();
      const response = await supplierService.approveSupplier(itemId);
      if (response.status === 'success') {
        toast.success('Phê duyệt cửa hàng thành công');
        fetchItems(pagination.currentPage, searchTerm);
      } else {
        toast.error('Phê duyệt cửa hàng thất bại');
      }
    } catch (error) {
      toast.error('Đã có lỗi xảy ra khi phê duyệt cửa hàng');
      console.error('Lỗi khi phê duyệt cửa hàng:', error);
    }
    setLoading(false);
  };

  const fetchItems = async (page, search) => {
    try {
      setLoading(true);
      const params = Object.fromEntries([...searchParams]);
      const supplierService = new SupplierService();
      const response = await supplierService.getAllSuppliers({
        ...params,
        page,
        search,
      });
      if (response.status === 'success') {
        setItems(response.data.suppliers);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Lỗi khi tải cửa hàng:', error);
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
          Quản lý cửa hàng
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
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          {/*Sort By Dropdown - Placeholder */}
          <div className="relative inline-block">
            <fieldset className="fieldset">
              <select
                value=""
                className="select select-primary py-0 max-h-7  text-[0.65rem]"
                onChange={(e) => handleFilterChange('order_by', e.target.value)}
              >
                <option value="" className=" text-[0.65rem]" disabled>
                  Sắp xếp
                </option>
                <option value="store_name" className="text-[0.65rem]">
                  Tên cửa hàng
                </option>
                <option value="display_name" className=" text-[0.65rem]">
                  Tên hiển thị
                </option>
                <option value="business_license" className=" text-[0.65rem]">
                  Giấy phép
                </option>
                <option value="contact_phone" className=" text-[0.65rem]">
                  SĐT
                </option>
                <option value="address" className=" text-[0.65rem]">
                  Địa chỉ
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
                value=""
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
                value={pagination.limit}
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
                className="select select-primary py-0 max-h-7  text-[0.65rem]"
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="" className=" text-[0.65rem]">
                  Bộ lọc
                </option>
                <option value="pending" className="text-[0.65rem]">
                  Chờ phê duyệt
                </option>
                <option value="active" className=" text-[0.65rem]">
                  Đang hoạt động
                </option>
                <option value="suspended" className=" text-[0.65rem]">
                  Tạm khóa
                </option>
              </select>
            </fieldset>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <RiLoopLeftLine
            className="hover:text-green-700 text-xl cursor-pointer"
            title="Làm mới"
            onClick={handleRefesh}
          />

          <button
            onClick={handleOpenAddModal}
            className="float-end flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-xs cursor-pointer"
          >
            <LuPlus />
          </button>
        </div>
      </div>
      {/* Table */}

      <div>
        <table className="w-full table-fixed border-collapse shadow-sm bg-white">
          <thead className="bg-green-100 text-[0.65rem] md:text-xs ">
            <tr>
              <th className="w-[5%] px-1 py-2 text-center">STT</th>
              <th className="w-[11%] px-1 py-2 text-left">ID cửa hàng</th>
              <th className="w-[11%] px-1 py-2 text-left">Tên cửa hàng</th>
              <th className="w-[11%] px-1 py-2 text-left">Tên hiển thị</th>
              <th className="w-[11%] px-1 py-2 text-left">Giấy phép</th>
              <th className="w-[11%] px-1 py-2 text-left">SĐT</th>
              <th className="w-[11%] px-1 py-2 text-left">Địa chỉ</th>
              <th className="w-[11%] px-1 py-2 text-left">Trạng thái</th>
              <th className="w-[11%] px-1 py-2 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {loading && items.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-4 text-gray-500">
                  <span className="loading loading-dots loading-sm"></span>
                </td>
              </tr>
            ) : !loading && items.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-4 text-gray-500">
                  Không có người bán
                </td>
              </tr>
            ) : (
              items.map((item, index) => (
                <tr
                  key={item._id}
                  className={`border-b text-left text-[0.5rem] md:text-[0.65rem] transition
                      ${item.status === 'pending' ? 'bg-yellow-50' : item.status === 'suspended' ? 'bg-red-50' : 'hover:bg-gray-50'}
                      `}
                >
                  <td className="px-1 py-2 text-center">
                    {(pagination.currentPage - 1) * limitPerPage + index + 1}
                  </td>
                  <td className="px-1 py-2 truncate col-span-1">{item._id}</td>
                  <td className="px-1 py-2 truncate col-span-1">
                    {item.store_name}
                  </td>
                  <td className="px-1 py-2 truncate col-span-1">
                    {item?.display_name}
                  </td>
                  <td className="px-1 py-2 truncate col-span-1">
                    {item.business_license}
                  </td>
                  <td className="px-1 py-2 truncate col-span-1">
                    {item.contact_phone}
                  </td>
                  <td className="px-1 py-2 truncate col-span-1">
                    {item.address}
                  </td>
                  <td className="px-1 py-2 truncate col-span-1">
                    {item.status === 'active' ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full">
                        Hoạt động
                      </span>
                    ) : item.status === 'pending' ? (
                      <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full">
                        Chờ phê duyệt
                      </span>
                    ) : item.status === 'suspended' ? (
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full">
                        Tạm khóa
                      </span>
                    ) : (
                      ''
                    )}
                  </td>
                  {item.status === 'active' ? (
                    <td className="px-1 py-2 text-center">
                      <button
                        onClick={() => handleOpenEditModal(item, false)}
                        className="cursor-pointer mx-2"
                      >
                        <LuFilePen />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="text-amber-500 hover:text-amber-700 cursor-pointer  mx-2"
                      >
                        <LuTrash2 />
                      </button>
                    </td>
                  ) : item.status === 'pending' ? (
                    <td className="px-1 py-2 text-center">
                      <button
                        onClick={() => handleOpenEditModal(item, true)}
                        className="cursor-pointer mx-2 text-orange-600 text-sm"
                        title="Phê duyệt người bán"
                      >
                        <LuInfo />
                      </button>
                    </td>
                  ) : null}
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
        <SupplierEditModal
          item={selectedItem}
          isApprove={isApproveModel}
          onApprove={handleAprrove}
          onSuccess={() => fetchItems(pagination.currentPage, searchTerm)}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};
export default SupplierManager;
