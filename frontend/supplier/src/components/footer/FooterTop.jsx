import { PiPlantBold } from "react-icons/pi";
import { TbTruckDelivery } from "react-icons/tb";
import { TbRosetteDiscount } from "react-icons/tb";
import { AiOutlineDollarCircle } from "react-icons/ai";

const FooterTop = () => {
  return (
    <div className="offer-showcase w-full flex flex-row items-center justify-between px-20 gap-x-10 bg-neutral-50 py-5 font-semibold ">
      <div className="offer-item flex flex-row items-center justify-between gap-4 border-r border-neutral-200 pr-5">
        <PiPlantBold className="text-xl"></PiPlantBold>
        <span className="my-3 text-xs text-gray-600">Thực phẩm mới mỗi ngày</span>
      </div>
      <div className="offer-item flex flex-row items-center justify-between gap-4 border-r border-neutral-200 pr-5">
        <TbTruckDelivery className="text-xl"></TbTruckDelivery>
        <span className="my-3 text-xs text-gray-600">Miễn phí vận chuyển cho đơn từ 500.000đ</span>
      </div>
      <div className="offer-item flex flex-row items-center justify-between gap-4 border-r border-neutral-200 pr-5">
        <TbRosetteDiscount className="text-xl"></TbRosetteDiscount>
        <span className="my-3 text-xs text-gray-600">Giảm giá hằng ngày</span>
      </div>
      <div className="offer-item flex flex-row items-center justify-between gap-4">
        <AiOutlineDollarCircle className="text-xl"></AiOutlineDollarCircle>
        <span className="my-3 text-xs text-gray-600">Giá tốt nhất thị trường</span>
      </div>
    </div>
  );
}

export default FooterTop;
