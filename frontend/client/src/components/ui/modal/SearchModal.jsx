import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CiSearch } from 'react-icons/ci';
import ProductService from '../../../services/product.service.js';
import { Link } from 'react-router-dom';
import { FormatPrice } from '../../../utils/index.js';

const SearchModal = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openModal, setOpenModal] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  const handleSearch = (value) => {
    setKeyword(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      if (!value.trim()) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      setOpenModal(true);
      const productService = new ProductService();

      const res = await productService.searchProducts(value, { limit: 5 });

      if (res?.status === 'success') {
        setSuggestions(res.data.products);
      } else {
        setSuggestions([]);
      }

      setLoading(false);
    }, 350);
  };

  const handleEnter = (e) => {
    if (e.key === 'Enter') {
      setOpenModal(false);
      setKeyword('');
      setSuggestions([]);
      navigate(`/search?keyword=${keyword}`);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.search-modal__content')) {
        setOpenModal(false);
      }
    };

    document.addEventListener('click', handleClickOutside);

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // Dóng modal khi chuyển trang
  useEffect(() => {
    setOpenModal(false);
  }, [location.pathname]);

  return (
    <div className="relative w-full">
      <div className="search-modal__content bg-gray-100 flex items-center justify-between rounded-lg pr-4">
        <input
          type="text"
          placeholder="Search for Products, fruit, meat, egg..."
          className="search-input w-full text-xs p-3 rounded bg-gray-100 focus:outline-none placeholder:text-xs"
          value={keyword}
          onChange={(e) => handleSearch(e.target.value)}
          onKeyDown={(e) => handleEnter(e)}
        />
        <CiSearch className="text-2xl cursor-pointer" />
      </div>

      {/* SUGGESTION DROPDOWN */}
      {openModal && keyword && (
        <div className="absolute top-full left-0 right-0 bg-white rounded-lg shadow-md z-50">
          {loading && (
            <div className="p-3 text-center text-gray-500 text-sm">
              Đang tìm...
            </div>
          )}

          {!loading && suggestions.length === 0 && (
            <div className="p-3 text-center text-gray-500 text-sm">
              Không tìm thấy sản phẩm
            </div>
          )}

          {!loading &&
            suggestions.length > 0 &&
            suggestions.map((item) => (
              <Link
                to={`/product/${item._id}`}
                key={item._id}
                className="flex items-center gap-3 p-3 hover:bg-gray-100 transition"
              >
                <img
                  src={item?.images[0].image_url}
                  className="w-12 h-12 rounded object-cover"
                />
                <div className="flex flex-grow flex-col w-full justify-between gap-1">
                  <p className="text-sm font-medium text-left">{item.name}</p>
                  <div className="flex items-center justify-end gap-2">
                    {item.price?.discount_price > 0 && (
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-gray-400 line-through">
                          {FormatPrice(item?.price?.base_price)}
                        </p>
                        <p className="text-xs text-red-500 font-bold">
                          {FormatPrice(item?.price?.discount_price)}
                        </p>
                      </div>
                    )}
                    {!item.price?.discount_price && (
                      <p className="text-xs text-red-500 font-bold">
                        {FormatPrice(item?.price?.base_price)}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
};

export default SearchModal;
