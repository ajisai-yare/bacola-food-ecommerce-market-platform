import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FormatPrice } from '../../utils';
// services
import ProductService from '../../services/product.service';
import CategoryService from '../../../../admin/src/services/category.service';
// components
import ProductPanel from '../../components/product/ProductPanel';
// icons
import { LuArrowRight, LuArrowLeft } from 'react-icons/lu';
import { RiLoopLeftFill } from 'react-icons/ri';

const ProductListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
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
    fetchItems(1, value);
  };

  const handleFilterChange = (e) => {
    const value = e.target.value;

    // Tạo NEW params để React Router nhận biết thay đổi
    const newParams = new URLSearchParams(searchParams);

    // Clear filters
    const keysToClear = ['status', 'onSale', 'bestseller'];
    keysToClear.forEach((key) => newParams.delete(key));

    const config = {
      sale: {
        status: 'available',
        onSale: 'true',
      },
      bestseller: {
        status: 'available',
        bestseller: 'true',
      },
    };

    if (value && config[value]) {
      Object.entries(config[value]).forEach(([key, val]) =>
        newParams.set(key, val)
      );
    } else if (value) {
      newParams.set('status', value);
    }

    setSearchParams(newParams);

    fetchItems(1, searchTerm);
  };

  const fetchCategories = async () => {
    try {
      const categoryService = new CategoryService();
      const response = await categoryService.getAllCategories();
      if (response.status === 'success') {
        setCategories(response.data.categories);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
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
    fetchCategories();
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
                <div className="text-lg font-bold">Quản lý sản phẩm</div>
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

              <div className="flex flex-row justify-between items-center text-[0.65rem] mb-2 w-full">
                <div>
                  <select className="px-2 py-1 text-[0.65rem]">
                    <option value="">Danh mục</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  className="px-2 py-1"
                  onClick={() => fetchItems(pagination.currentPage, searchTerm)}
                >
                  <RiLoopLeftFill
                    size={14}
                    className={`                 
                        ${loading ? 'text-orange-700 animate-spin cursor-not-allowed' : 'cursor-pointer hover:text-green-700'}
}`}
                  />
                </button>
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
                <div>
                  <select
                    className="px-2 py-1 text-[0.65rem]"
                    onChange={handleFilterChange}
                  >
                    <option value="">Bộ lọc</option>
                    <option value="available">Đang bán</option>
                    <option value="sale">Khuyến mãi</option>
                    <option value="bestseller">Bán chạy</option>
                    <option value="out_of_stock">Hết hàng</option>
                    <option value="discontinued">Ngừng kinh doanh</option>
                    <option value="hidden">Ẩn</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Product list */}
          <div className="grid grid-cols-1 gap-2 text-[0.65rem]">
            {loading ? (
              <div className="w-full flex justify-center items-center">
                <div className="loading loading-dots loading-sm"></div>
              </div>
            ) : (
              !loading &&
              items.length === 0 && (
                <p className="text-gray-600">Không có sản phẩm nào.</p>
              )
            )}
            {!loading &&
              items.length > 0 &&
              items.map((item) => (
                <div
                  key={item._id}
                  onClick={() => setSelectedItem(item)}
                  className={`border rounded-xs py-2 px-3 text-left hover:shadow-md transition cursor-pointer
                  ${
                    selectedItem?._id === item._id
                      ? 'border-orange-200 bg-orange-50 shadow-sm'
                      : 'border-gray-200'
                  }
                ${item.status === 'available' && item.stock_qty <= item.inventory.threshold ? 'bg-red-50' : 'bg-white'}
                  `}
                >
                  <div className="flex flex-row items-center gap-4 w-full">
                    <div className="h-15 w-15 overflow-hidden">
                      {item?.images && item.images.length > 0 ? (
                        <img
                          src={
                            item?.images?.find((img) => img.is_main)
                              ?.image_url ||
                            item.images[0]?.image_url ||
                            '/images/placeholder-image.png'
                          }
                          alt={item.images[0]?.image_alt || item.name}
                          className="object-cover h-full w-full"
                        />
                      ) : (
                        <div className="sekeleton h-15 w-15 bg-gray-200 p-1"></div>
                      )}
                    </div>
                    <div className="flex flex-col w-full items-start justify-start ">
                      <div className="w-full flex flex-row justify-between items-center">
                        <div className="font-semibold w-3/4">{item.name}</div>
                        {item.status === 'available' &&
                        item.stock_qty < item.inventory.threshold ? (
                          <div className="text-orange-500 font-bold mt-1 w-1/4 text-right">
                            Sắp hết hàng
                          </div>
                        ) : item.status === 'out_of_stock' ? (
                          <div className="text-red-500 font-bold mt-1 w-1/4 text-right">
                            Hết hàng
                          </div>
                        ) : item.status === 'pending' ? (
                          <div className="text-blue-500 font-bold mt-1 w-1/4 text-right">
                            Chờ phê duyệt
                          </div>
                        ) : item.status === 'rejected' ? (
                          <div className="text-red-500 font-bold mt-1 w-1/4 text-right">
                            Từ chối
                          </div>
                        ) : item.status === 'approved' ? (
                          <div className="text-green-500 font-bold mt-1 w-1/4 text-right">
                            Đã phê duyệt
                          </div>
                        ) : (
                          ''
                        )}
                      </div>
                      {item.latest_price.discount_price > 0 ? (
                        <div className="flex items-center gap-2">
                          <div className="text-orange-500 font-bold">
                            {FormatPrice(item.latest_price.discount_price)}
                          </div>
                          <div className="text-gray-500 line-through">
                            {FormatPrice(item.latest_price.base_price)}
                          </div>
                        </div>
                      ) : (
                        <div className="text-orange-500 font-bold">
                          {FormatPrice(item.latest_price.base_price)}
                        </div>
                      )}
                      <p className="text-gray-500 mt-1">
                        Trạng thái:{' '}
                        {item.status === 'available'
                          ? 'Đang bán'
                          : item.status === 'out_of_stock'
                            ? 'Hết hàng'
                            : item.status === 'discontinued'
                              ? 'Ngừng kinh doanh'
                              : item.status === 'hidden'
                                ? 'Ẩn'
                                : item.status === 'pending'
                                  ? 'Chờ phê duyệt'
                                  : item.status === 'rejected'
                                    ? 'Từ chối'
                                    : item.status === 'approved'
                                      ? 'Đã phê duyệt '
                                      : '-'}
                      </p>
                      {item.status === 'available' ||
                      item.status === 'out_of_stock' ||
                      item.status === 'discontinued' ? (
                        <p className="mt-1 text-gray-600">
                          Tồn kho:
                          <span
                            className={`ml-1 ${item.stock_qty <= item.inventory.threshold ? 'text-red-600 font-semibold' : ''}`}
                          >
                            {item.stock_qty}
                          </span>
                        </p>
                      ) : (
                        ''
                      )}
                    </div>
                  </div>
                </div>
              ))}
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
          <ProductPanel
            product={selectedItem}
            categories={categories}
            onClose={() => setSelectedItem(null)}
            onSuccess={() => {
              fetchItems(pagination.currentPage, searchTerm);
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ProductListPage;
