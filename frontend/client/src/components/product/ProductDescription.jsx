import React from 'react';

const ProductDescription = ({ item }) => {
  if (!item) return null;

  return (
    <div className="bg-white">
      {/* CHI TIẾT SẢN PHẨM */}
      <h2 className="text-md text-left px-4">CHI TIẾT SẢN PHẨM</h2>

      <div className="">
        <div className="grid grid-cols-1 md:grid-cols-3 p-4 gap-4 text-[0.65rem] text-left">
          <div className="font-medium text-gray-500">Danh Mục</div>
          <div className="md:col-span-2">
            <span className="hover:underline cursor-pointer text-indigo-600">
              {item.category_id ? item.category_id?.group : '—'}
            </span>
            <span>{' › '}</span>
            <span className="hover:underline cursor-pointer text-indigo-600">
              {item.category_id ? item.category_id?.name : '—'}
            </span>
          </div>
          <div className="font-medium text-gray-500">Nhà cung cấp</div>
          <div className="md:col-span-2 hover:text-indigo-600 hover:underline cursor-pointer">
            {item.supplier_id?.display_name || '—'}
          </div>

          <div className="font-medium text-gray-500">Gửi từ</div>
          <div className="md:col-span-2">
            {item.supplier_id?.address || '—'}
          </div>
        </div>
      </div>

      {/* MÔ TẢ SẢN PHẨM */}
      <h2 className="text-md text-left p-4">MÔ TẢ SẢN PHẨM</h2>

      <div className="leading-relaxed whitespace-pre-line text-gray-700 text-justify px-4 text-xs ">
        {item.description || 'Chưa có mô tả sản phẩm.'}
      </div>
    </div>
  );
};

export default ProductDescription;
