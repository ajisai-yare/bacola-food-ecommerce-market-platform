import { useLocation, Link } from 'react-router-dom';

const BreadCrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const routeTitles = {
    'san-pham': 'Sản phẩm',
    'danh-muc': 'Danh mục sản phẩm',
    'thit-hai-san': 'Thịt & Hải sản',
    'banh-keo': 'Bánh kẹo',
    'do-uong': 'Đồ uống',
    'trai-cay': 'Trái cây',
  };

  return (
    <div className="breadcrumbs text-xs md:text-sm lg:text-base ">
      <ul>
        {pathnames.map((name, index) => {
          const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          const label = routeTitles[name] || name;

          return (
            <li
              key={routeTo}
              className={`font-semibold font-theme-dosis uppercase ${
                isLast ? ' text-gray-500' : ''
              } text-xs`}
            >
              {isLast ? (
                <span>{label}</span>
              ) : (
                <Link to={routeTo}>{label}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default BreadCrumbs;
