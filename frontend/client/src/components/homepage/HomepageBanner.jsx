import { Link } from 'react-router-dom';

const HomepageBanner = () => {
  return (
    <div className="homepage-banner px-20 py-10">
      <div className="flex flex-row gap-5">
        <div className="homepage-banner__item flex-2/3">
          <div className="homepage-banner__link stack cursor-pointer">
            <div className="content-wrapper w-full flex flex-col justify-center items-start gap-5 pl-15">
              <div className="content-header flex flex-row gap-3 text-sm font-theme-dosis uppercase items-center">
                <div className="content-description font-medium">
                  Ưu đãi giảm giá
                </div>
                <div className="content-discount p-1 font-semibold text-emerald-700 bg-linear-to-r from-emerald-300 to-emerald-100 rounded-3xl">
                  20% giá trị
                </div>
              </div>
              <div className="content-main w-52 text-justify flex flex-col gap-2">
                <h3 className="entry-title text-4xl font-bold leading-11">
                  Những điều tốt nhất cho gia đình
                </h3>
                <div className="content-text text-sm font-normal">
                  Chỉ trong tuần này
                </div>
              </div>
              <div className="content-footer flex flex-row gap-2 items-baseline justify-between">
                <span className="price-text text-sm">Đơn hàng từ</span>
                <span className="price text-3xl text-red-600 font-bold">
                  200.000đ
                </span>
              </div>
              <div className="content-button flex items-center justify-center w-32 h-10 bg-sky-400 text-white rounded-3xl font-semibold hover:bg-sky-700 transition duration-300">
                <Link to={'/product'}>Mua ngay</Link>
              </div>
            </div>
            <div className="image-wrapper">
              <img
                src="banner01.png"
                alt="sale20%off"
                className="rounded-lg"
              ></img>
            </div>
          </div>
        </div>
        <div className="homepage-banner__item flex-1/3">
          <Link
            to={'/product'}
            className="homepage-banner__link cursor-pointer"
          >
            <img
              src="sidebar-banner.gif"
              alt="banner-cafe"
              className=" object-cover rounded-lg"
            />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomepageBanner;
