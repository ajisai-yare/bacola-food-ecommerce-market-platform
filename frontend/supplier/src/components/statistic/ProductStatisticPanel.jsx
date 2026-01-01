const ProductStatisticPanel = ({ title, summary, reviews, reports }) => {
  if (!summary) return null;

  const { totalProducts = 0, totalSold = 0 } = summary;
  const { totalReviews = 0, totalReviewedProducts = 0 } = reviews || {};
  const { totalReports = 0, totalReportedProducts = 0 } = reports || {};
  return (
    <div className="text-[0.65rem] border rounded-xs bg-gray-50 sticky top-[64px] px-2">
      {/* TITLE */}
      <div className="font-semibold text-gray-700 my-2 text-sm text-left">
        {title}
      </div>

      {/* PRODUCT SUMMARY */}
      <Block title="Thông tin sản phẩm">
        <Item label="Tổng sản phẩm" value={totalProducts} />
        <Item label="Tổng lượt bán" value={totalSold} />
      </Block>

      {/* REVIEW SUMMARY */}
      <Block title="Đánh giá sản phẩm">
        <Item label="Tổng đánh giá" value={totalReviews} />
        <Item label="Số sản phẩm được đánh giá" value={totalReviewedProducts} />
      </Block>

      {/* REPORT SUMMARY */}
      <Block title="Báo cáo sản phẩm">
        <Item label="Tổng lượt báo cáo" value={totalReports} />
        <Item label="Số sản phẩm bị báo cáo" value={totalReportedProducts} />
      </Block>
    </div>
  );
};

/* ================== SUB ================== */

const Block = ({ title, children }) => (
  <div className="border border-gray-200 rounded-xs p-2 mb-2">
    <div className="font-semibold text-gray-700 mb-1">{title}</div>
    <div className="space-y-1">{children}</div>
  </div>
);

const Item = ({ label, value, highlight }) => (
  <div className="flex justify-between">
    <span>{label}</span>
    <span
      className={`font-semibold ${highlight ? 'text-green-600' : 'text-gray-700'}`}
    >
      {value}
    </span>
  </div>
);

export default ProductStatisticPanel;
