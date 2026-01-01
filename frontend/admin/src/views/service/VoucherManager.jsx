import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GetDateFromTimestamp, FormatPrice } from '../../utils/index.js';
// Icons
import { LuInfo, LuArrowRight, LuArrowLeft, LuPlus } from 'react-icons/lu';
import { RiLoopLeftLine } from 'react-icons/ri';
// Components
import VoucherEditModal from '../../components/service/VoucherEditModal.jsx';
// Service
import VoucherService from '../../services/voucher.service.js';

const VoucherManager = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const searchTerm = searchParams.get('search') || '';
  const orderBy = searchParams.get('order_by') || '';
  const orderDirection = searchParams.get('order_direction') || '';
  const limitPerPage = searchParams.get('limit') || 0;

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

  const handleClose = () => {
    setIsModalOpen(false);
    setEditItem(null);
  };

  const fetchItems = async (page, search) => {
    try {
      setLoading(true);
      const params = Object.fromEntries([...searchParams]);
      const voucherService = new VoucherService();
      const response = await voucherService.getAllVouchers({
        ...params,
        page,
        search,
      });
      if (response.status === 'success') {
        setItems(response.data.vouchers);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Lỗi khi tải mã giảm giá:', error);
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
          Quản lý mã giảm giá
        </div>
        {/*Search Bar */}
        <div className="flex rounded-md overflow-hidden">
          <input
            type="text"
            placeholder="Tìm kiếm theo code..."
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
                value={orderBy}
                className="select select-primary py-0 max-h-7  text-[0.65rem]"
                onChange={(e) => handleFilterChange('order_by', e.target.value)}
              >
                <option value="" className=" text-[0.65rem]" disabled>
                  Sắp xếp
                </option>
                <option value="code" className="text-[0.65rem]">
                  Code
                </option>
                <option value="discount_qty" className=" text-[0.65rem]">
                  SL
                </option>
                <option value="used_qty" className=" text-[0.65rem]">
                  Đã dùng
                </option>
                <option value="discount_type" className=" text-[0.65rem]">
                  Loại giảm giá
                </option>
                <option value="discount_value" className=" text-[0.65rem]">
                  Giá trí giảm
                </option>
                <option value="start_date" className=" text-[0.65rem]">
                  Ngày bắt đầu
                </option>
                <option value="end_date" className=" text-[0.65rem]">
                  Ngày kết thúc
                </option>
                <option value="status" className=" text-[0.65rem]">
                  Trạng thái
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
                <option value="active" className=" text-[0.65rem]">
                  Hoạt động
                </option>
                <option value="expired" className=" text-[0.65rem]">
                  Hết hạn
                </option>
                <option value="disabled" className="text-[0.65rem]">
                  Vô hiệu hóa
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

          <button
            onClick={() => setIsModalOpen(true)}
            className="float-end flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-xs cursor-pointer"
          >
            <LuPlus />
          </button>
        </div>
      </div>
      {/* Table */}
      <div>
        <table className="w-full table-fixed border-collapse shadow-sm text-[0.65rem]">
          <thead className="bg-green-100 ">
            <tr>
              <th className="w-[5%] py-2 px-1 text-center">STT</th>
              <th className="w-[10%] py-2 px-1 text-left">ID mã</th>
              <th className="w-[12%] py-2 px-1 text-left">Code</th>
              <th className="w-[7%] py-2 px-1 text-left">SL</th>
              <th className="w-[7%] py-2 px-1 text-left">Đã dùng</th>
              <th className="w-[10%] py-2 px-1 text-left">Loại</th>
              <th className="w-[10%] py-2 px-1 text-left">Giá trị</th>
              <th className="w-[10%] py-2 px-1 text-left">Điều kiện</th>
              <th className="w-[10%] py-2 px-1 text-left">Trạng thái</th>
              <th className="w-[10%] py-2 px-1 text-left">Ngày kết thúc</th>
              <th className="py-2 px-1 text-center">HĐ</th>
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
                  colSpan={11}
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
                      item.status === 'disabled'
                        ? 'bg-red-100'
                        : item.status === 'expired'
                          ? 'bg-orange-100'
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
                  <td className="py-2 px-1 truncate">{item.code}</td>
                  <td className="py-2 px-1 truncate">
                    {item.discount_qty || 0}
                  </td>
                  <td className="py-2 px-1 truncate">{item.used_qty || 0}</td>
                  <td className="py-2 px-1 truncate">
                    {item.discount_type === 'percent' ? 'Phần trăm' : 'Số tiền'}
                  </td>
                  <td className="py-2 px-1 truncate">
                    {FormatPrice(item.discount_value)}
                  </td>
                  <td className="py-2 px-1 truncate">
                    {FormatPrice(item.min_order_value)}
                  </td>
                  <td className="py-2 px-1 truncate">
                    {item.status === 'disabled' ? (
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full">
                        Vô hiệu hóa
                      </span>
                    ) : item.status === 'expired' ? (
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full">
                        Hết hạn
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full">
                        Hoạt động
                      </span>
                    )}
                  </td>

                  <td className="py-2 px-1 truncate">
                    {GetDateFromTimestamp(item.end_date)}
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

            {getVisiblePages().map((page, index) => (
              <button
                key={`page-${page}-${index}`}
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
        <VoucherEditModal
          key={editItem ? editItem._id : 'new'}
          item={editItem}
          onSuccess={handleRefresh}
          onClose={handleClose}
        />
      )}
    </div>
  );
};

export default VoucherManager;
