const HomepageBannerShipper = () => {
  return (
    <div className="banner-shipper px-20">
      <div className="flex flex-row">
        <div className="flex flex-2/4 justify-center items-center bg-[#b9e2ff] rounded-s-lg  text-sm">
          <span className="font-semibold">100% giao hàng an toàn &nbsp;</span>
          không cần hợp đồng với đơn vị vận chuyển
        </div>
        <div className="flex-1/4">
          <img
            src="banner-2.png"
            alt="Banner Shipper"
            className="h-24 w-full object-cover object-center"
          />
        </div>
      </div>
    </div>
  );
};

export default HomepageBannerShipper;
