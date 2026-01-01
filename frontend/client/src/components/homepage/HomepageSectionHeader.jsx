import { Link } from 'react-router-dom';
// Icons
import { IoIosArrowRoundForward } from 'react-icons/io';

const HomepageSectionHeader = ({ title, subtitle }) => {
  return (
    <div className="module-header flex justify-between align-center">
      <div className="flex flex-1/2 flex-col justify-center items-start">
        <h4 className="entry-title font-theme-dosis uppercase font-semibold text-lg">
          {title}
        </h4>
        <div className="entry-description text-xs text-gray-400">
          {subtitle}
        </div>
      </div>
      <div className="flex-1/2 flex justify-end items-center">
        <Link
          to="/product"
          className="text-xs text-gray-400 hover:text-gray-500 border border-gray-400 px-5 py-1.5 rounded-full flex items-center cursor-pointer"
        >
          Xem tất cả
          <IoIosArrowRoundForward className="inline-block text-lg" />
        </Link>
      </div>
    </div>
  );
};

export default HomepageSectionHeader;
