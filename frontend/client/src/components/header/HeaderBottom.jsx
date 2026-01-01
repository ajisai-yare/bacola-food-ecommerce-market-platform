import React from 'react';
import CategoryDropdown from '../ui/dropdown/CategoryDropdown';
import Navbar from '../ui/navbar/Navbar';

const HeaderButton = () => {
  return (
    <div className="header-bottom">
      <div className="flex flex-row justify-between items-center px-20">
        <CategoryDropdown></CategoryDropdown>
        <Navbar></Navbar>
      </div>
      <hr className="border-b-0.5 border-neutral-200 mt-1" />
    </div>
  );
};

export default HeaderButton;
