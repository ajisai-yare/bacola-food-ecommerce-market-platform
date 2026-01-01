import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';
// import { useDispatch } from 'react-redux';
import ProductService from '../services/product.service';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import BreadCrumbs from '../components/common/BreadCrumbs';
import ProductCategories from '../components/product/ProductCategory';
import ProductCard from '../components/product/ProductCard';

const ProductPage = () => {
  const location = useLocation();
  const params = useParams();
  // const isProductPage = location.pathname.startsWith('/product');
  const { group, category } = params;
  console.log('group:', group, 'category:', category);
  const isSearchPage = location.pathname.startsWith('/search');
  const searchParams = new URLSearchParams(location.search);
  const searchTerm = searchParams.get('keyword') || '';

  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
  });
  const [items, setItems] = useState([]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchItems(newPage, searchTerm);
    }
  };
  const limitPerPage = 12;

  const getVisiblePages = () => {
    const total = Number(pagination.totalPages);
    const current = Number(pagination.currentPage);

    if (total <= 3) return [...Array(total)].map((_, i) => i + 1);

    if (current === 1) return [1, 2, 3];

    if (current === total) return [total - 2, total - 1, total];

    return [current - 1, current, current + 1];
  };

  const fetchItems = async (page, sort = '') => {
    try {
      setLoading({ status: 'loading', message: 'Đang tải sản phẩm...' });

      const order_by = sort ? sort.split('-')[0] : 'created_at';
      const order_direction = sort ? sort.split('-')[1] : 'desc';

      const productService = new ProductService();
      let response;

      // 1) Search page
      if (isSearchPage && searchTerm) {
        response = await productService.searchProducts(searchTerm, {
          page,
          limit: limitPerPage,
          order_by,
          order_direction,
        });
      }
      // 2) Category page → /group/category
      else if (category) {
        response = await productService.getProductsByCategory(category, {
          page,
          limit: limitPerPage,
          order_by,
          order_direction,
        });
      }
      // 3) Group page → /group
      else if (group) {
        response = await productService.getProductsByGroup(group, {
          page,
          limit: limitPerPage,
          order_by,
          order_direction,
        });
      }
      // 4) Default → all products
      else {
        response = await productService.getAllProducts({
          page,
          limit: limitPerPage,
          order_by,
          order_direction,
        });
      }

      const data = response.data || {};

      setItems(data.products || []);
      setPagination(data.pagination || {});
      setLoading({
        status: 'success',
        message: response.message || 'Tải sản phẩm thành công',
      });
    } catch (error) {
      console.error('Lỗi khi tải sản phẩm:', error);
      setItems([]);
      setLoading({
        status: 'error',
        message: 'Xảy ra sự cố khi tải sản phẩm. Hãy thử lại sau.',
      });
    }
  };

  useEffect(() => {
    fetchItems(1, '', '');
  }, []);

  useEffect(() => {
    fetchItems(1, '');
  }, [searchTerm]);

  useEffect(() => {
    fetchItems(1, '');
  }, [category, group]);

  return (
    <div className="product-page px-20 py-2">
      <div>
        <BreadCrumbs />
      </div>
      <div className=" grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
        <div className="category-menu lg:col-span-1">
          <ProductCategories />
        </div>
        <div className="section-wrapper col-span-2">
          <div className="section-header mb-4">
            <div className="flex justify-between items-center bg-gray-100 p-4 rounded-md">
              <span className="text-gray-500 opacity-60 text-xs">
                {isSearchPage
                  ? `${pagination.total || 0} kết quả tìm kiếm`
                  : ''}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-gray-700 opacity-60 text-xs">
                  Sắp xếp:
                </span>
                <select className="text-xs px-2 py-1 focus:outline-none font-bold cursor-pointer">
                  <option value="created_at-desc">Mới nhất</option>
                </select>
              </div>
            </div>
          </div>
          {loading.status === 'loading' ? (
            <div className="loading loading-dots loading-sm"></div>
          ) : loading.status === 'error' ? (
            <div className="p-4 text-center text-red-500">
              {loading.message}
            </div>
          ) : items.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              Không có sản phẩm nào.
            </div>
          ) : (
            <div className="section-content">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {items.map((product) => (
                  <ProductCard
                    key={product._id}
                    item={product}
                    className="border-y border-gray-200"
                  ></ProductCard>
                ))}
              </div>
              {pagination.totalPages > 1 && (
                <div className="join my-5">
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
                          ? 'btn-active bg-sky-500 text-gray-200'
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
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
