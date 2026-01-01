import BreadCrumbs from '../components/common/BreadCrumbs';
import ProductCategories from '../components/product/ProductCategory';
import ProductCard from '../components/product/ProductCard';

const ProductPage = () => {
  const product_list = [
    {
      title: 'Việt quất Mỹ - 500g',
      imageSrc: '/product/product-image_1.png',
      imageSrcSet: '/product/product-image_1.png 1024w',
      imageSizes: '(max-width: 600px) 100vw, 50vw',
      altText: 'Mô tả sản phẩm 1',
      productUrl: '/products/product1',
      inStock: true,
      rating: 4.5,
      reviewsCount: 10,
      isOnSale: true,
      regularPrice: 100,
      salePrice: 80,
      percentOff: '20%',
    },
    {
      title: 'Xíu mại gà kiểu Ý - Hoàn toàn tự nhiên',
      imageSrc: '/product/product-image_2.png',
      imageSrcSet: '/product/product-image_2.png 1024w',
      imageSizes: '(max-width: 600px) 100vw, 50vw',
      altText: 'Mô tả sản phẩm 2',
      productUrl: '/products/product2',
      inStock: true,
      rating: 4.0,
      reviewsCount: 5,
      isOnSale: false,
      regularPrice: 150,
      salePrice: 100,
      percentOff: '33%',
    },
    {
      title: 'Sữa Fairlife 2% không chứa lactose - 1L',
      imageSrc: '/product/product-image_3.png',
      imageSrcSet: '/product/product-image_3.png 1024w',
      imageSizes: '(max-width: 600px) 100vw, 50vw',
      altText: 'Mô tả sản phẩm 3',
      productUrl: '/products/product3',
      inStock: true,
      rating: 5.0,
      reviewsCount: 20,
      isOnSale: true,
      regularPrice: 200,
      salePrice: 150,
      percentOff: '25%',
    },
    {
      title: 'Foster Farms Takeout Crispy Classic Buffalo Wings',
      imageSrc: '/product/product-image_4.png',
      imageSrcSet: '/product/product-image_4.png 1024w',
      imageSizes: '(max-width: 600px) 100vw, 50vw',
      altText: 'Mô tả sản phẩm 4',
      productUrl: '/products/product4',
      inStock: true,
      rating: 3.5,
      reviewsCount: 8,
      isOnSale: false,
      regularPrice: 120,
      salePrice: null,
      percentOff: null,
    },
    {
      title: 'Bánh mì baguette Pháp - 300g',
      imageSrc: '/product/product-image_5.png',
      imageSrcSet: '/product/product-image_5.png 1024w',
      imageSizes: '(max-width: 600px) 100vw, 50vw',
      altText: 'Mô tả sản phẩm 5',
      productUrl: '/products/product5',
      inStock: true,
      rating: 4.2,
      reviewsCount: 15,
      isOnSale: true,
      regularPrice: 50,
      salePrice: 40,
      percentOff: '20%',
    },
    {
      title: 'Nước ngọt Coca-Cola - 1.5L',
      imageSrc: '/product/product-image_1.png',
      imageSrcSet: '/product/product-image_1.png 1024w',
      imageSizes: '(max-width: 600px) 100vw, 50vw',
      altText: 'Mô tả sản phẩm 6',
      productUrl: '/products/product6',
      inStock: true,
      rating: 4.8,
      reviewsCount: 30,
      isOnSale: false,
      regularPrice: 30,
      salePrice: null,
      percentOff: null,
    },
    {
      title: 'Nước ngọt Coca-Cola - 1.5L',
      imageSrc: '/product/product-image_1.png',
      imageSrcSet: '/product/product-image_1.png 1024w',
      imageSizes: '(max-width: 600px) 100vw, 50vw',
      altText: 'Mô tả sản phẩm 6',
      productUrl: '/products/product6',
      inStock: true,
      rating: 4.8,
      reviewsCount: 30,
      isOnSale: false,
      regularPrice: 30,
      salePrice: null,
      percentOff: null,
    },
    {
      title: 'Nước ngọt Coca-Cola - 1.5L',
      imageSrc: '/product/product-image_1.png',
      imageSrcSet: '/product/product-image_1.png 1024w',
      imageSizes: '(max-width: 600px) 100vw, 50vw',
      altText: 'Mô tả sản phẩm 6',
      productUrl: '/products/product6',
      inStock: true,
      rating: 4.8,
      reviewsCount: 30,
      isOnSale: false,
      regularPrice: 30,
      salePrice: null,
      percentOff: null,
    },
  ];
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
              <span className="text-gray-700 opacity-60 text-xs">
                {product_list.length} sản phẩm
              </span>
              <div className="flex items-center gap-2">
                <span className="text-gray-700 opacity-60 text-xs">
                  Sắp xếp:
                </span>
                <select className="text-xs px-2 py-1 focus:outline-none font-bold">
                  <option value="newest">Mới nhất</option>
                  <option value="best-selling">Bán chạy</option>
                </select>
              </div>
            </div>
          </div>
          <div className="section-content">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {product_list.map((product, index) => (
                <ProductCard
                  key={index}
                  item={product}
                  className="border-y border-gray-200"
                ></ProductCard>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
