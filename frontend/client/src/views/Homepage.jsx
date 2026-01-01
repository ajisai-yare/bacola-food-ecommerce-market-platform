import { useState, useEffect } from 'react';

// Services
import ProductService from '../services/product.service';

// Components
import HomepageBanner from '../components/homepage/HomepageBanner';
import HomepageMultiBanner from '../components/homepage/HomepageMutilBanner';
import HomepageBestSellers from '../components/homepage/HomepageBestSellers';
import HomepageNewest from '../components/homepage/HomepageNewest';
import HomepageBannerShipper from '../components/homepage/HomepageBannerShipper';

const Homepage = () => {
  const [loading, setLoading] = useState(false);
  const [saleProducts, setSaleProducts] = useState([]);
  const [newestProducts, setNewestProducts] = useState([]);

  const fetchSaleProducts = async (page, search = '', sort = '') => {
    try {
      setLoading(true);
      const order_by = sort ? sort.split('-')[0] : undefined;
      const order_direction = sort ? sort.split('-')[1] : undefined;
      const productService = new ProductService();
      const response = await productService.getHomepageProducts({
        page: Number(page) || 1,
        limit: Number(12),
        order_by: order_by || 'created_at',
        order_direction: order_direction || 'desc',
        search,
      });
      console.log('Response homepage products:', response);
      setNewestProducts(response.data.newProducts);
      setSaleProducts(response.data.saleProducts);
      setLoading(false);
    } catch (error) {
      console.error('Lỗi khi tải sản phẩm:', error);
      setSaleProducts([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaleProducts(1, '', '');
  }, []);
  return (
    <div className="homepage w-full">
      <HomepageBanner></HomepageBanner>
      <HomepageMultiBanner></HomepageMultiBanner>
      <HomepageBestSellers
        items={saleProducts}
        loading={loading}
      ></HomepageBestSellers>
      <HomepageBannerShipper></HomepageBannerShipper>
      <HomepageNewest items={newestProducts} loading={loading}></HomepageNewest>
    </div>
  );
};

export default Homepage;
