import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import CategoryService from '../../services/category.service';

const FooterMiddle = () => {
  const [items, setItems] = useState([]);

  const fetchItems = async () => {
    try {
      const categoryService = new CategoryService();
      const responses = await categoryService.getCategoriesGrouped({
        limit: 5,
      });
      setItems(responses?.data?.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div className="footer-categories w-full bg-neutral-50 py-5">
      <hr className="text-neutral-300"></hr>
      <div className="w-full grid grid-cols-5 gap-6 px-30 justify-between">
        {items &&
          items.length > 0 &&
          items.map((group) => (
            <div className="grid-cols-10 col" key={group._id}>
              <div className="category__title font-theme-dosis uppercase font-semibold text-left">
                {group._id}
              </div>
              <ul className="category__list flex flex-col items-start justify-start gap-2 mt-3 text-xs">
                {group.items &&
                  group.items.map((category) => (
                    <li className="category__item" key={category._id}>
                      <Link
                        to={`/category/${category.value}`}
                        className="category__link"
                        key={category._id}
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
      </div>
    </div>
  );
};

export default FooterMiddle;
