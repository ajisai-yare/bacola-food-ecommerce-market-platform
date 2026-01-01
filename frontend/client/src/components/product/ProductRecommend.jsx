// Components
import ProductCard from './ProductCard.jsx';
const SKELETON_COUNT = 20;

const ProductRecommend = ({ items, loading }) => {
  if (!items || items.length === 0) {
    return null;
  }
  const displayItems = loading
    ? Array.from({ length: SKELETON_COUNT })
    : items.slice(0, SKELETON_COUNT);

  return (
    <div className="bg-white">
      <h2 className="text-md text-left p-4">SẢN PHẨM KHÁC CỦA CỬA HÀNG</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
        {displayItems.map((product, index) => (
          <ProductCard
            key={loading ? index : product._id}
            item={product}
            loading={loading}
          />
        ))}
      </div>
    </div>
  );
};
export default ProductRecommend;
