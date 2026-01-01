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
} from 'react-icons/lu';
import { RiLoopLeftLine } from 'react-icons/ri';

// Components
import UserEditModal from '../../components/user/UserEditModal';
// Service
import UserService from '../../services/user.service';

const UserManager = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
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

  const handleOpenEditModal = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (itemId) => {
    try {
      if (!window.confirm('Bạn có chắc chắn muốn xóa người dùng này không?')) {
        return;
      }
      const userService = new UserService();
      const response = await userService.deleteUser(itemId);
      if (response.status === 'success') {
        toast.success('Xóa người dùng thành công');
        fetchItems(pagination.currentPage, searchTerm);
      } else {
        toast.error('Xóa người dùng thất bại');
      }
    } catch (error) {
      toast.error('Đã có lỗi xảy ra khi xóa người dùng');
      console.error('Lỗi khi xóa người dùng:', error);
    }
  };

  const handleRefesh = () => {
    setSearchParams({});
    fetchItems(1, '');
  };

  const fetchItems = async (page, search) => {
    try {
      setLoading(true);
      const params = Object.fromEntries([...searchParams]);
      const userService = new UserService();
      const response = await userService.getAllUser({
        ...params,
        page,
        search,
      });
      if (response.status === 'success') {
        console.log('Fetched users:', response.data.users);
        setItems(response.data.users);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Lỗi khi tải người dùng:', error);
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
          Quản lý người dùng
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
                <option value="username" className="text-[0.65rem]">
                  Username
                </option>
                <option value="full_name" className=" text-[0.65rem]">
                  Họ tên
                </option>
                <option value="email" className=" text-[0.65rem]">
                  Email
                </option>
                <option value="phone" className=" text-[0.65rem]">
                  SĐT
                </option>
                <option value="role" className=" text-[0.65rem]">
                  Vai trò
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
                onChange={(e) =>
                  handleFilterChange(
                    e.target.value === 'user' ||
                      e.target.value === 'supplier' ||
                      e.target.value === 'admin'
                      ? 'role'
                      : 'status',
                    e.target.value
                  )
                }
              >
                <option value="" className=" text-[0.65rem]">
                  Bộ lọc
                </option>
                <option value="user" className="text-[0.65rem]">
                  Khách hàng
                </option>
                <option value="supplier" className=" text-[0.65rem]">
                  Người bán
                </option>
                <option value="admin" className=" text-[0.65rem]">
                  Quản trị viên
                </option>
                <option value="active" className=" text-[0.65rem]">
                  Hoạt động
                </option>
                <option value="inactive" className=" text-[0.65rem]">
                  Chưa kích hoạt
                </option>
                <option value="banned" className=" text-[0.65rem]">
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
            <LuPlus /> Thêm
          </button>
        </div>
      </div>
      {/* Table */}
      {loading ? (
        <span className="loading loading-dots loading-sm"></span>
      ) : (
        <div>
          <table className="w-full border-collapse shadow-sm text-[0.65rem]">
            <thead className="bg-green-100">
              <tr>
                <th className="px-1 py-2 text-center">STT</th>
                <th className="px-1 py-2 text-left">ID</th>
                <th className="px-1 py-2 text-left">Username</th>
                <th className="px-1 py-2 text-left">Họ tên</th>
                <th className="px-1 py-2 text-left">Email</th>
                <th className="px-1 py-2 text-left">SĐT</th>
                <th className="px-1 py-2 text-left">Vai trò</th>
                <th className="px-1 py-2 text-left">Trạng thái</th>
                <th className="px-1 py-2 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-4 text-gray-500">
                    Chưa có người dùng nào
                  </td>
                </tr>
              ) : (
                items.map((item, index) => (
                  <tr
                    key={item.id}
                    className={`border-b transition text-left
                      ${
                        item.status === 'banned'
                          ? 'bg-red-50'
                          : item.status === 'inactive'
                            ? 'bg-yellow-50'
                            : 'bg-white hover:bg-gray-50 '
                      }`}
                  >
                    <td className="px-1 py-2 text-center">
                      {(pagination.currentPage - 1) * limitPerPage + index + 1}
                    </td>
                    <td
                      className="px-1 py-2 max-w-[90px] truncate"
                      title={item._id}
                    >
                      {item._id}
                    </td>
                    <td className="px-1 py-2 truncate">{item.username}</td>
                    <td
                      className="px-1 py-2 truncate max-w-[90px]"
                      title={item.full_name}
                    >
                      {item.full_name}
                    </td>
                    <td
                      className="px-1 py-2 truncate max-w-[90px]"
                      title={item.email}
                    >
                      {item.email}
                    </td>
                    <td className="px-1 py-2 truncate">{item.phone}</td>
                    <td className="px-1 py-2 truncate">{item.role}</td>
                    <td className="px-1 py-2 truncate">
                      {item.status === 'active' ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full">
                          Hoạt động
                        </span>
                      ) : item.status === 'inactive' ? (
                        <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full">
                          Chưa kích hoạt
                        </span>
                      ) : item.status === 'banned' ? (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full">
                          Tạm khóa
                        </span>
                      ) : (
                        ''
                      )}
                    </td>
                    <td className="px-1 py-2 text-center">
                      <button
                        onClick={handleOpenEditModal.bind(this, item)}
                        className="cursor-pointer mx-2"
                      >
                        <LuFilePen />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="text-gray-500 hover:text-gray-700 cursor-pointer  mx-2"
                      >
                        <LuTrash2 />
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
      )}

      {/* Modal Form */}
      {isModalOpen && (
        <UserEditModal
          item={selectedItem}
          onSuccess={() => fetchItems(pagination.currentPage, searchTerm)}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {importModalOpen && (
        <UserImportModal
          onClose={() => setImportModalOpen(false)}
          onSuccess={() => fetchItems(pagination.currentPage, searchTerm)}
        />
      )}
    </div>
  );
};

export default UserManager;
