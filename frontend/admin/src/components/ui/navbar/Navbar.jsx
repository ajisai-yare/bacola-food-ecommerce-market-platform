import React from 'react';
import { Link } from 'react-router-dom';
import { GiMeat } from 'react-icons/gi';
import { IoFastFood } from 'react-icons/io5';
import { FaCoffee } from 'react-icons/fa';
import { GiFruitBowl } from 'react-icons/gi';

const Navbar = () => {
  return (
    <nav className="navbar basis-2/3 justify-end">
      <ul className="navbar-content flex flex-row gap-x-2 uppercase text-xs font-semibold font-theme-dosis text-neutral-500">
        <li className="hover:bg-sky-100 hover:text-sky-400 px-3 py-2 rounded-4xl">
          <Link
            to="product/thit-hai-san"
            className="flex items-center gap-2 justify-between"
          >
            <GiMeat className="text-xl"></GiMeat>
            <span>Thịt & Hải sản</span>
          </Link>
        </li>
        <li className="hover:bg-sky-100 hover:text-sky-400 px-3 py-2 rounded-4xl">
          <Link
            to="product/banh-keo"
            className="flex items-center gap-2 justify-between"
          >
            <IoFastFood className="text-xl"></IoFastFood>
            <span>Bánh kẹo</span>
          </Link>
        </li>
        <li className="hover:bg-sky-100 hover:text-sky-400 px-3 py-2 rounded-4xl">
          <Link
            to="product/do-uong"
            className="flex items-center gap-2 justify-between"
          >
            <FaCoffee className="text-xl"></FaCoffee>
            <span>Đồ uống</span>
          </Link>
        </li>
        <li className="hover:bg-sky-100 hover:text-sky-400 px-3 py-2 rounded-4xl">
          <Link
            to="product/trai-cay-rau-cu"
            className="flex items-center gap-2 justify-between"
          >
            <GiFruitBowl className="text-xl"></GiFruitBowl>
            <span>Trái cây</span>
          </Link>
        </li>
        <li className="hover:bg-sky-100 hover:text-sky-400 px-3 py-2 rounded-4xl">
          <Link to="/blog">Blog</Link>
        </li>
        <li className="hover:bg-sky-100 hover:text-sky-400 px-3 py-2 rounded-4xl">
          <Link to="/contact">Liên lạc</Link>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;
