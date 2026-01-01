import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

// Redux
import { useSelector, useDispatch } from 'react-redux';
import { cartUpdated } from '../../store/slice/authSlice.js';

// Services
import ProductService from '../../services/product.service.js';
import CartItemService from '../../services/cartitem.service.js';
import ReviewService from '../../services/review.service.js';

// Components
import ProductGallery from '../../components/product/ProductGallery';
import ProductInfo from '../../components/product/ProductInfo';
import ProductSeller from '../../components/product/ProductSeller.jsx';
import ProductDescription from '../../components/product/ProductDescription.jsx';
import ProductReview from '../../components/product/ProductReview.jsx';
import ProductRecommend from '../../components/product/ProductRecommend.jsx';
import ReportModal from '../../components/ui/modal/ReportModal.jsx';

const ProductDetailPage = () => {
  const { productId } = useParams();
  const user = useSelector((state) => state.auth.user);
  const cart = useSelector((state) => state.auth.cart);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [item, setItem] = useState(null);
  const [recommendedItems, setRecommendedItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [totalReviews, setTotalReviews] = useState(0);
  const [ratingSummary, setRatingSummary] = useState([]);
  const [qty, setQty] = useState(1);

  const handleQtyChange = (newQty) => {
    if (newQty < 1) {
      toast.error('Số lượng phải lớn hơn 0');
      return;
    }
    setQty(newQty);
  };

  const handleAddToCart = async () => {
    console.log('Adding to cart:', item, qty);
    if (!item) {
      toast.error('Sản phẩm chưa được tải xong');
      return;
    }
    if (!user) {
      toast.error('Hãy đăng nhập để thêm sản phẩm vào giỏ hàng');
      return;
    }
    try {
      const cartItemService = new CartItemService();
      console.log(
        'Cart ID:',
        cart._id,
        'Product ID:',
        item?._id,
        'Quantity:',
        qty
      );
      await cartItemService.addItemToMyCart(cart._id, item?._id, qty);
      dispatch(cartUpdated());
    } catch (error) {
      console.error('Error adding item to cart:', error);
      toast.error('Không thể thêm sản phẩm vào giỏ hàng');
    }
  };

  const handleUpdateReview = async (data) => {
    try {
      const updatedReview = data[0];
      const reviewService = new ReviewService();
      const response = await reviewService.updateReview(
        'Product',
        updatedReview.target_id,
        updatedReview._id,
        updatedReview
      );
      if (response.status === 'success') {
        toast.success('Cập nhật đánh giá thành công');
        fetchReviews();
      }
    } catch (error) {
      console.error('Error updating review:', error);
      toast.error('Không thể cập nhật đánh giá');
    }
  };

  const handleDeleteReview = async (deletedReview) => {
    try {
      const reviewService = new ReviewService();
      const response = await reviewService.deleteReview(
        'Product',
        deletedReview.target_id,
        deletedReview._id
      );
      if (response.status === 'success') {
        toast.success('Xóa đánh giá thành công');
        fetchReviews();
      }
    } catch (error) {
      console.error('Error deleting review:', error);
      toast.error('Không thể xóa đánh giá');
    }
  };

  const fetchItem = async () => {
    setLoading(true);
    try {
      const productService = new ProductService();
      const response = await productService.getProductById(productId);
      console.log('Fetched product response:', response);
      if (response.status === 'success') {
        setItem(response.data.product);
        document.title = response.data.product
          ? response.data.product.name
          : 'Chi tiết sản phẩm';

        setLoading(false);
        fetchReviews();
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendedItems = async () => {
    try {
      setLoading(true);
      const productService = new ProductService();
      const response = await productService.getRecommendedProducts(
        item?.supplier_id._id,
        {
          limit: 20,
        }
      );
      if (response.status === 'success') {
        console.log('Recommended products:', response);
        setRecommendedItems(response.data.products);
      }
    } catch (error) {
      console.error('Error fetching recommended products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const reviewService = new ReviewService();
      const response = await reviewService.getProductReviews(
        productId,
        'active'
      );
      if (response.status === 'success') {
        setReviews(response.data.reviews);
        setRatingSummary(response.data.rating_summary);
        setTotalReviews(response.data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  useEffect(() => {
    fetchItem();
    fetchRecommendedItems();
  }, [productId]);

  useEffect(() => {
    if (item && item.supplier_id) {
      fetchRecommendedItems();
    }
  }, [item]);

  useEffect(() => {
    fetchReviews();
  }, []);

  return (
    <div className="w-full bg-gray-100 min-h-screen pb-20 md:pb-0 ">
      <div className="py-3">
        <div className="max-w-2xl mx-auto bg-white md:p-6 rounded-xs shadow">
          {/* Mobile: stack, Desktop: 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-10 p-4 md:p-0">
            {/* LEFT */}
            <ProductGallery items={item ? item?.images : []} />

            {/* RIGHT */}
            <ProductInfo
              item={item ? item : null}
              ratingSummary={ratingSummary}
              totalReviews={totalReviews}
              qty={qty}
              onAddToCart={handleAddToCart}
              onQtyChange={handleQtyChange}
              onReport={() => setIsReportModalOpen(true)}
            />
          </div>
        </div>

        {/* Mobile Buy Bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-3 flex gap-2 z-50">
          <button
            className="flex-1 border border-red-500 text-red-500 rounded-xs py-3 font-semibold"
            onClick={handleAddToCart}
          >
            Thêm Vào giỏ hàng
          </button>
        </div>
      </div>
      {/* Seller Section */}
      <div className="pb-3">
        <div className="max-w-2xl mx-auto bg-white md:p-6 rounded-xs shadow">
          <ProductSeller item={item?.supplier_id} />
        </div>
      </div>

      {/* Description Section */}
      <div className="pb-3">
        <div className="max-w-2xl mx-auto bg-white md:p-6 rounded-xs shadow">
          <ProductDescription item={item} />
        </div>
      </div>

      {/* Reviews Section */}
      <div className="pb-3">
        <div className="max-w-2xl mx-auto bg-white md:p-6 rounded-xs shadow">
          <ProductReview
            reviews={reviews}
            ratingSummary={ratingSummary}
            sellerName={
              item?.supplier_id?.display_name || item?.supplier_id?.store_name
            }
            onUpdate={handleUpdateReview}
            onDelete={handleDeleteReview}
          />
        </div>
      </div>

      {/* Recommended Products Section */}
      <div className="pb-3">
        <div className="max-w-2xl mx-auto bg-white md:p-6 rounded-xs shadow">
          <ProductRecommend items={recommendedItems} loading={loading} />
        </div>
      </div>
      {/* Report Modal */}
      {isReportModalOpen && (
        <ReportModal
          onClose={() => setIsReportModalOpen(false)}
          productId={productId}
          supplierId={item ? item?.supplier_id._id : null}
        />
      )}
    </div>
  );
};

export default ProductDetailPage;
