import { Link } from 'react-router-dom';
import SearchModal from '../ui/modal/SearchModal';
import HeaderButton from '../ui/button/HeaderButton';

const HeaderMiddle = () => {
  return (
    <div className="header-middle">
      <div className="flex flex-row px-20 py-6 justify-between items-center">
        <div className="header-middle__logo basis-1/5">
          <div className="flex flex-col items-start">
            <Link to="/home">
              <img src="/logo.png" alt="Logo" className="logo min-w-30" />
              <div className="logo-text text-[12px] text-neutral-300">
                Online Grocery Shopping Center
              </div>{' '}
            </Link>
          </div>
        </div>
        <div className="header-middle__search basis-1/2">
          <SearchModal />
        </div>
        <div className="header-middle__button basis-1/7">
          <HeaderButton />
        </div>
      </div>
    </div>
  );
};

export default HeaderMiddle;
