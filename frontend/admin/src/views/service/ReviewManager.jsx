import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
// Icons
import { LuEye, LuEyeOff, LuArrowRight, LuArrowLeft } from 'react-icons/lu';
import { RiLoopLeftLine } from 'react-icons/ri';
// Service
import ReviewService from '../../services/review.service.js';

const ReviewManager = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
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

  const handleUpdateProductStatus = async (
    targetType,
    targetId,
    reviewId,
    newStatus
  ) => {
    if (
      !window.confirm(
        'Bạn có chắc chắn muốn cập nhật trạng thái đánh giá này không?'
      )
    ) {
      return;
    }
    try {
      setLoading(true);
      const reviewService = new ReviewService();
      const response = await reviewService.updateReviewStatus(
        targetType,
        targetId,
        reviewId,
        newStatus
      );
      if (response.status === 'success') {
        toast.success('Cập nhật trạng thái đánh giá thành công!');
        fetchItems(pagination.currentPage, searchTerm);
      }
    } catch (error) {
      console.error('Lỗi khi cập nhật trạng thái đánh giá:', error);
      toast.error('Cập nhật trạng thái đánh giá thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async (page, search) => {
    try {
      setLoading(true);
      const params = Object.fromEntries([...searchParams]);
      const reviewService = new ReviewService();
      const response = await reviewService.getAllProductReviews({
        ...params,
        page,
        search,
      });
      if (response.status === 'success') {
        setItems(response.data.reviews);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Lỗi khi tải đánh giá:', error);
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
          Quản lý đánh giá
        </div>
        {/*Search Bar */}
        {/* <div className="flex rounded-md overflow-hidden">
          <input
            type="text"
            placeholder="Tìm kiếm theo người đánh giá..."
            className="bg-white w-80 h-8 border border-gray-200 rounded-md p-2 focus:outline-none text-[0.65rem]"
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div> */}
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
                <option value="rating" className=" text-[0.65rem]">
                  Điểm
                </option>
                <option value="createdAt" className=" text-[0.65rem]">
                  Ngày tạo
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
                <option value="banned" className=" text-[0.65rem]">
                  Ẩn
                </option>
                <option value="active" className=" text-[0.65rem]">
                  Hiện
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
              <th className="w-[14%] py-2 px-1 text-left">ID đánh giá</th>
              <th className="w-[12%] py-2 px-1 text-left">Sản phẩm</th>
              <th className="w-[5%] py-2 px-1 text-left">Điểm</th>
              <th className="w-[18%] py-2 px-1 text-left">Nội dung</th>
              <th className="w-[5%] py-2 px-1 text-center">HĐ</th>
            </tr>
          </thead>
          <tbody>
            {loading.status === 'loading' ? (
              <tr>
                <td colSpan={7} className="text-center">
                  <span className="loading loading-dots loading-md py-4"></span>
                </td>{' '}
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
            ) : loading.status === 'success' && items?.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-4 text-gray-500">
                  {loading.message}
                </td>
              </tr>
            ) : (
              items?.map((item, index) => (
                <tr
                  key={item._id}
                  className={`border-b transition text-left
                    ${item.status === 'in_review' ? 'bg-red-100' : 'hover:bg-gray-50 '}
                    `}
                >
                  <td className="py-2 px-1 text-center">
                    {Number.isFinite(pagination.currentPage)
                      ? (pagination.currentPage - 1) * limitPerPage + index + 1
                      : index + 1}
                  </td>
                  <td className="py-2 px-1 truncate">{item._id}</td>
                  <td className="py-2 px-1 truncate">{item.product?.name}</td>
                  <td className="py-2 px-1 truncate">{item.rating}</td>
                  <td className="py-2 px-1 truncate">{item.comment}</td>

                  <td className="py-2 px-1 text-center">
                    {item.status === 'active' ? (
                      <button
                        onClick={() =>
                          handleUpdateProductStatus(
                            'Product',
                            item.target_id,
                            item._id,
                            'banned'
                          )
                        }
                        className="cursor-pointer mx-2 hover:text-green-700"
                      >
                        <LuEye />
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          handleUpdateProductStatus(
                            'Product',
                            item.target_id,
                            item._id,
                            'active'
                          )
                        }
                        className="cursor-pointer mx-2 text-red-500 hover:text-red-700"
                      >
                        <LuEyeOff />
                      </button>
                    )}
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
    </div>
  );
};

export default ReviewManager;
