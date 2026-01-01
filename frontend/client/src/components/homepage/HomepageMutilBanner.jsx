import { Link } from 'react-router-dom';

const HomepageMultiBanner = () => {
  return (
    <div className="homepage-multi-banner px-20 flex flex-row gap-5">
      <div className="">
        <div className="row ">
          <div className="col-12 col-lg-6">
            <div className="site-module module-banner image">
              <div className="module-body">
                <div className="banner-wrapper stack">
                  <div className="banner-content w-52 flex flex-col items-end justify-center pr-6 text-indigo-950">
                    <div className="content-main flex flex-col gap-1 text-start">
                      <h4 className="entry-subtitle text-xl font-thin">
                        Mọi thứ đều tươi mới
                      </h4>
                      <h3 className="entry-title text-3xl font-semibold">
                        chỉ có tại Bacola
                      </h3>
                      <div className="entry-text text-xs text-neutral-500">
                        Tuần lễ giảm giá vàng
                      </div>
                      <Link
                        to="/product"
                        className="w-fit bg-indigo-900 text-white px-4 py-2 mt-2 rounded-2xl text-xs hover:opacity-80 transition duration-300"
                      >
                        Shop Now
                      </Link>
                    </div>
                  </div>
                  <div className="banner-thumbnail">
                    <img src="home-banner-15.png" className="rounded-lg"></img>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-12 col-lg-6">
        <div className="site-module module-banner image align-right align-center">
          <div className="module-body">
            <div className="banner-wrapper stack">
              <div className="banner-content w-52 flex flex-col items-end justify-center pr-6 text-indigo-950">
                <div className="content-main flex flex-col gap-1 text-start">
                  <h4 className="entry-subtitle text-xl font-thin">
                    Khuyến mãi khủng
                  </h4>
                  <h3 className="entry-title text-3xl font-semibold">
                    Giảm giá 20%
                  </h3>
                  <div className="entry-text text-xs text-neutral-500">
                    Tuần lễ giảm giá vàng
                  </div>
                  <Link
                    to="/product"
                    className="w-fit bg-indigo-900 text-white px-4 py-2 mt-2 rounded-2xl text-xs hover:opacity-80 transition duration-300"
                  >
                    Shop Now
                  </Link>
                </div>
              </div>
              <div className="banner-thumbnail">
                <img
                  src="home-banner-16.png"
                  alt=""
                  className="rounded-lg"
                ></img>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomepageMultiBanner;
