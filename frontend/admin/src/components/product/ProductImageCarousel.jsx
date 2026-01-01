import React, { useState } from 'react';

const ProductImageCarousel = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  return (
    <>
      <div className="w-full bg-white p-1">
        {images.length > 0 && (
          <div className="flex gap-3">
            {/* ẢNH CHÍNH – CỘT TRÁI */}
            <div
              className="flex-1 flex justify-center items-center rounded  bg-gray-50 cursor-zoom-in"
              onClick={() => setIsZoomOpen(true)}
            >
              <img
                src={images[currentIndex].image_url}
                alt={images[currentIndex].image_alt}
                className="object-contain max-h-20 w-fit transition-all duration-300"
              />
            </div>

            {/* THUMBNAILS – CỘT PHẢI (TỐI ĐA 3 ẢNH) */}
            <div className="flex flex-col gap-2 overflow-y-auto h-25 pr-1 overflow-x-hidden">
              {images.map((img, index) => (
                <div
                  key={index}
                  className={`h-10 border rounded  cursor-pointer hover:opacity-80 transition-all ${
                    index === currentIndex ? 'ring-1 ring-green-400' : ''
                  }`}
                  onClick={() => setCurrentIndex(index)}
                >
                  <img
                    src={img.image_url}
                    alt={img.image_alt}
                    className="object-cover w-full h-full"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ZOOM MODAL */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center cursor-zoom-out"
          onClick={() => setIsZoomOpen(false)}
        >
          <img
            src={images[currentIndex].image_url}
            alt={images[currentIndex].image_alt}
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg shadow-lg"
          />
        </div>
      )}
    </>
  );
};

export default ProductImageCarousel;
