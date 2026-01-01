import HomepageSectionHeader from './HomepageSectionHeader';
import ProductCard from '../product/ProductCard';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const SKELETON_COUNT = 10;

const HomepageBestSellers = ({ items = [], loading }) => {
  const section_header = {
    title: 'Giá bán tốt nhất',
    subtitle: 'Những sản phẩm bán chạy nhất trong tuần',
  };

  // 👉 Dữ liệu hiển thị
  const displayItems = loading
    ? Array.from({ length: SKELETON_COUNT })
    : items.slice(0, SKELETON_COUNT);

  return (
    <section className="px-20 py-8">
      <HomepageSectionHeader
        title={section_header.title}
        subtitle={section_header.subtitle}
      />

      <div className="mt-5 border border-gray-200 rounded-xl relative">
        <Swiper
          modules={[Navigation, Pagination]}
          spaceBetween={16}
          slidesPerView={5}
          breakpoints={{
            320: { slidesPerView: 1 },
            640: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 5 },
          }}
        >
          {displayItems.map((product, index) => (
            <SwiperSlide key={loading ? index : product._id}>
              <ProductCard item={product} loading={loading} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export default HomepageBestSellers;
