import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
// Component
import ReportCard from '../../components/report/ReportCard.jsx';
import ReportPanel from '../../components/report/ReportPanel.jsx';
// Service
import ReportService from '../../services/report.service.js';
// icons
import { LuArrowRight, LuArrowLeft } from 'react-icons/lu';
import { RiLoopLeftFill } from 'react-icons/ri';

const ReportListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [items, setItems] = useState([]);
  const [orderDirection, setOrderDirection] = useState('');
  const [limitPerPage, setLimitPerPage] = useState(10);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
  });

  const [searchTerm, setSearchTerm] = useState('');

  const handleFilterChange = (e) => {
    const value = e.target.value;
    if (value) {
      searchParams.set('status', value);
    } else {
      searchParams.delete('status');
    }
    setSearchParams(searchParams);
    fetchItems(1, searchTerm);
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

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    fetchItems(1, value);
  };

  const fetchItems = async (page, search) => {
    try {
      setLoading(true);
      const filter = Object.fromEntries([...searchParams]);
      const reportService = new ReportService();
      const response = await reportService.getAllReports({
        page: Number(pagination.currentPage) || 1,
        limit: limitPerPage,
        order_by: 'updatedAt',
        order_direction: orderDirection || 'desc',
        ...filter,
        search,
      });
      if (response.status === 'success') {
        setItems(response.data.reports);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(1, searchTerm);
  }, [orderDirection, limitPerPage, searchParams]);

  return (
    <div className="px-4 w-full">
      <div className="grid grid-cols-5 gap-4">
        {/* LEFT: Header + List + Pagination */}
        <div className="col-span-3 pt-4">
          {/* Header */}
          <div className="sticky top-[64px] h-fit bg-gray-50 pt-2 border-b">
            <div className="flex flex-col items-start justify-start gap-2 mb-4 w-full">
              <div className="flex flex-row justify-between items-center w-full mb-2">
                <div className="text-lg font-bold">Tố cáo sản phẩm</div>
                <div className="search-box">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    placeholder="Tìm kiếm sản phẩm theo tên..."
                    className="border border-gray-300 rounded-xs px-3 py-1 focus:outline-none w-90 text[0.65rem] placeholder:text[0.65rem]"
                  />
                </div>
              </div>
              <div className="w-full flex flex-row justify-between items-center">
                <div className="text-gray-600 text-[0.65rem]">
                  Tổng số đơn hàng: {pagination.total}
                </div>
                <div className="flex flex-row justify-end items-center gap-2 text-[0.65rem] mb-2">
                  <div>
                    <button
                      className="px-2 py-1"
                      onClick={() => fetchItems(pagination.currentPage)}
                    >
                      <RiLoopLeftFill
                        size={14}
                        className={`                 
                                            ${loading ? 'text-orange-700 animate-spin cursor-not-allowed' : 'cursor-pointer hover:text-orange-700'}
                    }`}
                      />
                    </button>
                    <select
                      className="px-2 py-1 text-[0.65rem]"
                      onChange={(e) => setLimitPerPage(e.target.value)}
                    >
                      <option value="">Hiển thị</option>
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </select>
                  </div>
                  <div>
                    <select
                      className="px-2 py-1 text-[0.65rem]"
                      onChange={(e) => setOrderDirection(e.target.value)}
                    >
                      <option value="">Sắp xếp theo</option>
                      <option value="desc">Mới nhất</option>
                      <option value="asc">Cũ nhất</option>
                    </select>
                  </div>
                  <div>
                    <select
                      className="px-2 py-1 text-[0.65rem]"
                      onChange={handleFilterChange}
                    >
                      <option value="">Trạng thái</option>
                      <option value="open">Đang xử lý</option>
                      <option value="in_review">Đang xem xét</option>
                      <option value="resolved">Đã xử lý</option>
                      <option value="closed">Kết thúc</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order list */}
          {!loading ? (
            <div className="grid grid-cols-1 gap-2 text-[0.65rem] w-full">
              {items?.length === 0 && (
                <p className="text-gray-600">Không có báo cáo nào.</p>
              )}

              {items?.map((item) => (
                <ReportCard
                  key={item.id}
                  report={item}
                  onSelect={() => setSelectedItem(item)}
                />
              ))}
            </div>
          ) : (
            <div className="flex justify-center items-center h-40 w-full">
              <div className="loading-dots loading-sm "></div>
            </div>
          )}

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
                      ? 'btn-active bg-orange-400 text-gray-200'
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
        {/* RIGHT: Panel */}
        <div className="col-span-2">
          <ReportPanel
            report={selectedItem}
            onClose={() => setSelectedItem(null)}
            onSuccess={() => fetchItems(pagination.currentPage, searchTerm)}
          />
        </div>
      </div>
    </div>
  );
};

export default ReportListPage;
