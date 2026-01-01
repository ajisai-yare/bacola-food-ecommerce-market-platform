// Components
import HomepageSectionHeader from './HomepageSectionHeader';
import ProductCard from '../product/ProductCard';

const SKELETON_COUNT = 8;

const HomepageNewest = ({ items = [], loading }) => {
  const section_header = {
    title: 'Sản phẩm mới nhất',
    subtitle: 'Khám phá các sản phẩm mới cập nhật hàng tuần',
  };

  const displayItems = loading
    ? Array.from({ length: SKELETON_COUNT })
    : items.slice(0, SKELETON_COUNT);

  return (
    <section className="px-20 py-8 w-full">
      <HomepageSectionHeader
        title={section_header.title}
        subtitle={section_header.subtitle}
      />

      <div className="mt-5 rounded-lg w-full bg-white">
        <div className="flex flex-row w-full">
          {/* ===== LEFT BANNER ===== */}
          <div className="flex flex-1">
            <div className="category-wrapper stack">
              <div className="category-content flex flex-col justify-start items-start px-10 pt-10">
                <div className="banner-subtitle text-md text-indigo-950">
                  Weekly Discounts on
                </div>
                <div className="banner-title text-xl font-semibold text-neutral-800">
                  Fruits and Vegetables
                </div>
                <div className="banner-description text-xs text-gray-500 mt-1">
                  Bacola Weekend Discount
                </div>
              </div>

              <div className="category-thumbnail w-full h-full">
                <img
                  src="category-banner-1.png"
                  alt="Danh mục rau củ quả"
                  className="object-cover h-full w-full"
                />
              </div>
            </div>
          </div>

          {/* ===== PRODUCT GRID ===== */}
          <div className="flex flex-2 w-full bg-white pl-1">
            <div className="grid grid-cols-4 gap-2">
              {displayItems.map((product, index) => (
                <ProductCard
                  key={loading ? index : product._id}
                  item={product}
                  loading={loading}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomepageNewest;
