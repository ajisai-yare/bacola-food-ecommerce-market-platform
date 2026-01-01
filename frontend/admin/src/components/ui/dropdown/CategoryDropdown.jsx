import React from "react";
import { PiListBold } from "react-icons/pi";
import { IoIosArrowDown } from "react-icons/io";
import { FaCoffee } from "react-icons/fa";
import { IoFastFood } from "react-icons/io5";
import { GiSlicedBread } from "react-icons/gi";
import { MdEggAlt } from "react-icons/md";
import { IoSnow } from "react-icons/io5";
import { GiFruitBowl } from "react-icons/gi";
import { PiPlantFill } from "react-icons/pi";
import { GiMeat } from "react-icons/gi";

const CategoryDropdown = () => {
  return (
    <div className="category-dropdown basis-1/3 justify-start flex cursor-pointer">
      <div className="dropdown dropdown-start">
        <div tabIndex={0} role="button" className="flex items-center gap-3 px-5 py-3 text-[0.935rem] text-white bg-sky-400 rounded-3xl">
            <PiListBold />
            <span className="uppercase font-theme-dosis font-semibold">tất cả danh mục</span>
            <IoIosArrowDown />
        </div>

        <ul tabIndex={0} className="dropdown-content menu rounded-b-lg z-1 mt-3 w-52 gap-2 text-xs border-1 border-neutral-200 text-neutral-500 shadow-lg bg-white">
          <li className="dropdown-item flex flex-row items-center gap-1 hover:text-sky-400">
            <div className="dropdown-item__icon hover:bg-white text-xl">
              <FaCoffee></FaCoffee>
            </div>
            <div className="dropdown-item__name hover:bg-white">Đồ uống</div>
          </li>
          <li className="dropdown-item flex flex-row items-center gap-1 hover:text-sky-400">
            <div className="dropdown-item__icon hover:bg-white text-xl">
              <IoFastFood></IoFastFood>
            </div>
            <div className="dropdown-item__name hover:bg-white">Bánh kẹo</div>
          </li>
          <li className="dropdown-item flex flex-row items-center gap-1 hover:text-sky-400">
            <div className="dropdown-item__icon hover:bg-white text-xl">
              <GiSlicedBread></GiSlicedBread>
            </div>
            <div className="dropdown-item__name hover:bg-white">Bánh mì & Đồ nướng</div>
          </li>
          <li className="dropdown-item flex flex-row items-center gap-1 hover:text-sky-400">
            <div className="dropdown-item__icon hover:bg-white text-xl">
              <MdEggAlt></MdEggAlt>
            </div>
            <div className="dropdown-item__name hover:bg-white">Sữa & Ăn sáng</div>
          </li>
          <li className="dropdown-item flex flex-row items-center gap-1 hover:text-sky-400">
            <div className="dropdown-item__icon hover:bg-white text-xl">
              <IoSnow></IoSnow>
            </div>
            <div className="dropdown-item__name hover:bg-white">Thực phẩm đông lạnh</div>
          </li>
          <li className="dropdown-item flex flex-row items-center gap-1 hover:text-sky-400">
            <div className="dropdown-item__icon hover:bg-white text-xl">
              <GiFruitBowl></GiFruitBowl>
            </div>
            <div className="dropdown-item__name hover:bg-white">Trái cây & Rau củ</div>
          </li>
          <li className="dropdown-item flex flex-row items-center gap-1 hover:text-sky-400">
            <div className="dropdown-item__icon hover:bg-white text-xl">
              <PiPlantFill></PiPlantFill>
            </div>
            <div className="dropdown-item__name hover:bg-white">Gạo & Đồ khô</div>
          </li>
          <li className="dropdown-item flex flex-row items-center gap-1 hover:text-sky-400">
            <div className="dropdown-item__icon hover:bg-white text-xl">
              <GiMeat></GiMeat>
            </div>
            <div className="dropdown-item__name hover:bg-white">Thịt & Hải sản</div>
          </li>
        </ul>
      </div>
    </div>
  );
}

export default CategoryDropdown;
