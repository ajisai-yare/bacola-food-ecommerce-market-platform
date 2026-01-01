import { Link } from 'react-router-dom';
import { PiListBold } from 'react-icons/pi';
import { IoIosArrowDown } from 'react-icons/io';
import { FaCoffee } from 'react-icons/fa';
import { IoFastFood, IoSnow } from 'react-icons/io5';
import { GiSlicedBread, GiFruitBowl, GiMeat } from 'react-icons/gi';
import { MdEggAlt } from 'react-icons/md';
import { PiPlantFill } from 'react-icons/pi';

const CategoryDropdown = () => {
  return (
    <div className="category-dropdown basis-1/3 flex justify-start cursor-pointer">
      <div className="dropdown dropdown-start">
        {/* BUTTON */}
        <div
          tabIndex={0}
          role="button"
          className="flex items-center gap-3 px-5 py-3 text-[0.935rem] text-white bg-sky-400 rounded-3xl"
        >
          <PiListBold />
          <span className="uppercase font-theme-dosis font-semibold">
            tất cả danh mục
          </span>
          <IoIosArrowDown />
        </div>

        {/* DROPDOWN */}
        <ul
          tabIndex={0}
          className="dropdown-content z-10 mt-3 w-56 rounded-b-lg border border-neutral-200 bg-white text-xs text-neutral-500 shadow-lg"
        >
          {/* Đồ uống */}
          <li>
            <Link
              to="/do-uong"
              className="flex items-center gap-2 px-3 py-2 hover:text-sky-400"
            >
              <FaCoffee className="text-xl" />
              <span>Đồ uống</span>
            </Link>
          </li>

          {/* Bánh kẹo */}
          <li>
            <Link
              to="/banh-keo"
              className="flex items-center gap-2 px-3 py-2 hover:text-sky-400"
            >
              <IoFastFood className="text-xl" />
              <span>Bánh kẹo</span>
            </Link>
          </li>

          {/* Sữa & ăn sáng */}
          <li>
            <Link
              to="/sua-an-sang"
              className="flex items-center gap-2 px-3 py-2 hover:text-sky-400"
            >
              <MdEggAlt className="text-xl" />
              <span>Sữa & Ăn sáng</span>
            </Link>
          </li>

          {/* Đông mát */}
          <li>
            <Link
              to="/thuc-pham-dong-mat"
              className="flex items-center gap-2 px-3 py-2 hover:text-sky-400"
            >
              <IoSnow className="text-xl" />
              <span>Thực phẩm đông mát</span>
            </Link>
          </li>

          {/* Trái cây */}
          <li>
            <Link
              to="/trai-cay-rau-cu"
              className="flex items-center gap-2 px-3 py-2 hover:text-sky-400"
            >
              <GiFruitBowl className="text-xl" />
              <span>Trái cây & Rau củ</span>
            </Link>
          </li>

          {/* Gạo & đồ khô */}
          <li>
            <Link
              to="/gao-do-kho"
              className="flex items-center gap-2 px-3 py-2 hover:text-sky-400"
            >
              <PiPlantFill className="text-xl" />
              <span>Gạo & Đồ khô</span>
            </Link>
          </li>

          {/* Thịt & hải sản */}
          <li>
            <Link
              to="/thit-hai-san"
              className="flex items-center gap-2 px-3 py-2 hover:text-sky-400"
            >
              <GiMeat className="text-xl" />
              <span>Thịt & Hải sản</span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default CategoryDropdown;
