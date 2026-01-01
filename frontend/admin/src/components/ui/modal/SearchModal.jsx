import React from "react";
import { CiSearch } from "react-icons/ci";

const SearchModal = () => {
  return (
    <div className="search-modal ">
      <div className="search-modal__content bg-gray-100 flex items-center justify-between rounded-lg pr-4">
        <input
          type="text"
          placeholder="Search for Products, fruit, meat, egg .etc..."
          className="search-input w-full text-xs p-3 rounded bg-gray-100 focus:outline-none placeholder:text-xs"
              />
        <CiSearch className="text-2xl cursor-pointer" />
      </div>
    </div>
  );
};

export default SearchModal;
