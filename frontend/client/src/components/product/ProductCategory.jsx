import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import CategoryService from '../../services/category.service';
import { CiFilter } from 'react-icons/ci';
import { RiLoopLeftLine } from 'react-icons/ri';

const ProductCategories = () => {
  const { group, category } = useParams();

  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const fetchItems = async () => {
    try {
      const categoryService = new CategoryService();
      const responses = await categoryService.getAllCategories();
      setItems(responses?.data?.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // xử lý chọn từ URL
  useEffect(() => {
    if (!items.length) return;

    if (category) {
      const found = items.find((c) => c.value === category);
      setSelected(found ? [found] : []);
      document.title = found ? found.name : 'Danh mục sản phẩm';
      return;
    }

    if (group) {
      const found = items.filter((c) => c.group_value === group);
      setSelected(found);
      document.title = found[0]?.group || 'Danh mục sản phẩm';
      return;
    }

    setSelected([]);
  }, [items, category, group]);

  // handle chọn thủ công
  const handleSelect = (cat) => {
    const isSelected = selected.some((s) => s._id === cat._id);

    if (isSelected) {
      setSelected([]);
    } else {
      setSelected([cat]);
    }
  };

  // reorder nhưng CHỈ khi render (không setState)
  const displayItems = useMemo(() => {
    if (!selected.length) return items;

    const selectedIds = selected.map((s) => s._id);

    return [
      ...selected,
      ...items.filter((item) => !selectedIds.includes(item._id)),
    ];
  }, [items, selected]);

  return (
    <>
      {/* mobile filter button */}
      <div className="block md:hidden mb-4">
        <button
          className="flex items-center gap-2 text-xs font-semibold text-gray-700 border border-gray-300 px-3 py-2 rounded-md"
          onClick={() => setIsDrawerOpen(true)}
        >
          <CiFilter size={18} /> Lọc sản phẩm
        </button>
      </div>

      {/* desktop sidebar */}
      <div className="hidden md:block w-full md:w-54">
        <div className="flex gap-2 mb-4 items-center justify-between">
          <h2 className="font-theme-dosis font-semibold text-md text-gray-800 uppercase">
            Danh mục sản phẩm
          </h2>
          <Link to="/product" onClick={() => setSelected([])}>
            <RiLoopLeftLine
              size={16}
              className="text-gray-500 cursor-pointer hover:text-indigo-800"
            />
          </Link>
        </div>

        <ul className="space-y-1">
          {displayItems.map((cat) => (
            <li key={cat._id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selected.some((s) => s._id === cat._id)}
                onChange={() => handleSelect(cat)}
                className="h-3 w-3 accent-sky-500 checked:accent-sky-600"
              />
              <Link
                to={
                  selected.some((s) => s._id === cat._id)
                    ? '/product'
                    : `/${cat.group_value}/${cat.value}`
                }
                className={`text-xs ${
                  selected.some((s) => s._id === cat._id)
                    ? 'text-gray-800 font-medium'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {cat.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* overlay */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 bg-black opacity-30 z-40"
          onClick={() => setIsDrawerOpen(false)}
        ></div>
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-white z-50 shadow-lg transform transition-transform duration-300 ${
          isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h2 className="text-md font-semibold text-gray-800">
            Danh mục sản phẩm
          </h2>
          <button
            className="text-sm text-gray-600"
            onClick={() => setIsDrawerOpen(false)}
          >
            ✕
          </button>
        </div>

        <ul className="p-4 space-y-2 overflow-y-auto h-[calc(100%-3rem)]">
          {displayItems.map((cat) => (
            <li key={cat._id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selected.some((s) => s._id === cat._id)}
                onChange={() => handleSelect(cat)}
                className="h-3 w-3 accent-indigo-800"
              />
              <Link
                to={`/category/${cat.value}`}
                onClick={() => setIsDrawerOpen(false)}
                className={`text-sm ${
                  selected.some((s) => s._id === cat._id)
                    ? 'text-gray-900 font-medium'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {cat.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default ProductCategories;
