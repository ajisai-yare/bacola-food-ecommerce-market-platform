import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
// Services
import ProductService from '../../services/product.service';
// Components
import InventoryPanel from '../../components/product/InventoryPanel.jsx';
// icons
import { LuArrowRight, LuArrowLeft } from 'react-icons/lu';
import { RiLoopLeftFill } from 'react-icons/ri';

const InventoryPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [items, setItems] = useState([]);
  const [limitPerPage, setLimitPerPage] = useState(10);
  const [orderDirection, setOrderDirection] = useState('desc');
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
  });

  const [searchTerm, setSearchTerm] = useState('');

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
    setSearchParams(value ? { search: value } : {});
    fetchItems(1, value);
  };

  const fetchItems = async (page, search = '', sort = '') => {
    setLoading(true);
    try {
      const order_by = sort ? sort.split('-')[0] : undefined;
      const filter = Object.fromEntries([...searchParams]);
      const productService = new ProductService();
      const response = await productService.getAllProducts({
        page: Number(page) || 1,
        limit: limitPerPage,
        order_by: order_by || 'created_at',
        order_direction: orderDirection || 'desc',
        ...filter,
        search,
      });

      if (response.status === 'success') {
        setItems(response.data.products);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(1, '');
  }, [limitPerPage, orderDirection]);

  return (
    <div className="pl-4">
      <div className="grid grid-cols-5 gap-4">
        {/* LEFT: Header + List + Pagination */}
        <div className="col-span-3 pt-4">
          {/* Header */}
          <div className="sticky top-[64px] h-fit bg-gray-50 pt-2 border-b">
            <div className="flex flex-col items-start justify-start gap-2 mb-4 w-full">
              <div className="flex flex-row justify-between items-center w-full mb-2">
                <div className="text-lg font-bold">Quản lý tồn kho</div>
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

              <div className="flex flex-row justify-end items-center gap-2 text-[0.65rem] mb-2 w-full">
                <div>
                  <button
                    className="px-2 py-1"
                    onClick={() =>
                      fetchItems(pagination.currentPage, searchTerm)
                    }
                  >
                    <RiLoopLeftFill
                      size={14}
                      className={`                 
                        ${loading ? 'text-orange-700 animate-spin cursor-not-allowed' : 'cursor-pointer hover:text-green-700'}
}`}
                    />
                  </button>
                </div>
                <div>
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
              </div>
            </div>
          </div>

          {/* Inventory table */}
          <div className="grid grid-cols-1 gap-2 text-[0.65rem]">
            <table className="table-auto w-full border-collapse border border-gray-200">
              <thead className="bg-orange-300 border-orange-400 text-xs">
                <tr>
                  <th className="border border-orange-400 px-2 py-1">
                    Tên sản phẩm
                  </th>
                  <th className="border border-orange-400 px-2 py-1">
                    Tồn kho
                  </th>
                  <th className="border border-orange-400 px-2 py-1">
                    Giữ hàng
                  </th>
                  <th className="border border-orange-400 px-2 py-1">Ngưỡng</th>
                </tr>
              </thead>
              <tbody>
                {!loading && items.length > 0 ? (
                  items.map((item) => (
                    <tr
                      key={item._id}
                      className={`hover:bg-gray-100 cursor-pointer ${
                        selectedItem && selectedItem._id === item._id
                          ? 'bg-gray-200'
                          : item.status === 'approved'
                            ? 'bg-green-50'
                            : item.status === 'pending' ||
                                item.status === 'rejected'
                              ? 'opacity-80 cursor-not-allowed'
                              : item.status === 'out_of_stock'
                                ? 'bg-red-50'
                                : item.inventory &&
                                    item.inventory.stock <=
                                      item.inventory.threshold
                                  ? 'bg-yellow-50'
                                  : ''
                      }`}
                      onClick={() => setSelectedItem(item)}
                    >
                      <td className="border border-gray-300 px-2 py-1 text-left">
                        {item.name}
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        {item.inventory ? item.inventory.stock : '-'}
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        {item.inventory ? item.inventory.reserved : '-'}
                      </td>
                      <td className="border border-gray-300 px-2 py-1">
                        {item.inventory ? item.inventory.threshold : '-'}
                      </td>
                    </tr>
                  ))
                ) : !loading && items.length === 0 ? (
                  <tr>
                    <td className="px-2 py-4 text-center" colSpan="4">
                      Không có sản phẩm nào.
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td className="" colSpan="4">
                      <div className="loading loading-dots loading-sm my-4"></div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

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
          {selectedItem && (
            <InventoryPanel
              productId={selectedItem?._id}
              productName={selectedItem?.name || ''}
              productImage={
                selectedItem
                  ? selectedItem?.images?.find((img) => img.is_main)?.image_url
                  : selectedItem?.images[0]?.image_url
              }
              productStatus={selectedItem?.status || ''}
              onClose={() => setSelectedItem(null)}
              onSuccess={() => {
                fetchItems(pagination.currentPage, searchTerm);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;
