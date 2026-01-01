import { useState } from 'react';
import { toast } from 'react-toastify';
// Service
import ImageService from '../../services/image.service';

const ProductImagesModal = ({ productId, images, onClose, onSuccess }) => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSelectFiles = (e) => {
    setSelectedFiles([...e.target.files]);
  };

  const handleUpload = async () => {
    try {
      setLoading(true);
      const formData = new FormData();

      // Append từng file vào key "images"
      selectedFiles.forEach((file) => {
        formData.append('images', file);
      });

      const imageService = new ImageService();
      const response = await imageService.uploadProductImages(
        productId,
        formData
      );
      if (response.status === 'success') {
        toast.success('Tải ảnh lên thành công');
        setSelectedFiles([]);
        onClose();
        onSuccess();
      }
    } catch (error) {
      console.error('Upload images error:', error);
      toast.error('Tải ảnh thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetThumbnail = async (imageId) => {
    try {
      setLoading(true);
      const imageService = new ImageService();
      const response = await imageService.updateImage(imageId, {
        is_main: true,
        productId: productId,
      });
      if (response.status === 'success') {
        toast.success('Đặt ảnh chính thành công');
        onClose();
        onSuccess();
      }
    } catch (error) {
      console.error('Set thumbnail error:', error);
      toast.error('Đặt ảnh chính thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (imageId) => {
    try {
      setLoading(true);
      const imageService = new ImageService();
      const response = await imageService.deleteImage(imageId, productId);
      if (response.status === 'success') {
        toast.success('Xóa hình ảnh thành công');
        onClose();
        onSuccess();
      }
    } catch (error) {
      console.error('Delete image error:', error);
      toast.error('Xóa hình ảnh thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[700px] max-h-[70vh] rounded-lg shadow-lg p-5 flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <h2 className="text-lg font-semibold">Quản lý hình ảnh sản phẩm</h2>
          <button
            onClick={onClose}
            className="cursor-pointer font-bold hover:text-gray-500"
          >
            X
          </button>
        </div>

        {/* Upload Section */}
        <div className="mt-2 flex flex-row items-center gap-4">
          <label className="font-semibold">Thêm hình ảnh:</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleSelectFiles}
            className="block mt-2 border border-gray-300 rounded px-2 py-1 text-[0.65rem] focus:outline-none"
          />

          {selectedFiles.length > 0 && (
            <button
              onClick={handleUpload}
              disabled={loading}
              className="cursor-pointer mt-3 px-4 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300"
            >
              {loading ? 'Đang tải...' : `Tải lên (${selectedFiles.length})`}
            </button>
          )}
        </div>

        {/* Images List */}
        <div className="mt-5 overflow-auto flex-1">
          {images.length === 0 ? (
            <p className="text-gray-500 text-sm italic">
              Chưa có hình ảnh nào.
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {images.map((img) => (
                <div
                  key={img._id}
                  className="relative border rounded overflow-hidden group"
                >
                  <img
                    src={img.image_url}
                    alt="product"
                    className="w-full h-32 object-cover"
                  />

                  {img.is_main && (
                    <span className="absolute top-1 left-1 bg-orange-600 text-white text-[10px] px-2 py-0.5 rounded">
                      Ảnh chính
                    </span>
                  )}

                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex flex-col justify-center items-center space-y-2">
                    <button
                      onClick={() => handleSetThumbnail(img._id)}
                      className="px-3 py-1 text-xs bg-orange-400 text-black rounded hover:bg-orange-500 hover:text-white cursor-pointer"
                    >
                      Đặt ảnh chính
                    </button>

                    {!img.is_main && (
                      <button
                        onClick={() => handleDelete(img._id)}
                        className="px-3 py-1 text-xs bg-gray-100 rounded hover:bg-gray-300 cursor-pointer"
                      >
                        Xóa hình ảnh
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="pt-3 border-t mt-3 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1 rounded bg-gray-300 hover:bg-gray-400"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductImagesModal;
