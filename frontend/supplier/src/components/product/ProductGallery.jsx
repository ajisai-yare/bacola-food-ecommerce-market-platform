import { useState } from 'react';

const ProductGallery = ({ items = [] }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  return (
    <div className="flex flex-col gap-4 items-center">
      {/* Main image */}
      <img
        src={
          selectedImage
            ? selectedImage.image_url
            : items.find((img) => img.is_main)?.image_url ||
              (items.length > 0 ? items[0].image_url : '/product-image_1.png')
        }
        className="rounded-lg border object-cover w-60 h-fit "
        alt="product"
      />

      {/* Thumbnails – shared style for both mobile + desktop */}
      <div className="flex gap-3 overflow-x-auto pb-2 justify-between no-scrollbar">
        {items.map((img) => (
          <img
            key={img._id}
            src={img.image_url}
            className="w-10 flex-shrink-0 border cursor-pointer hover:border-red-500 object-cover"
            alt=""
            onClick={() => setSelectedImage(img)}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductGallery;
