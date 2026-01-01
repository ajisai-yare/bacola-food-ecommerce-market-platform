import { FormatDatetime } from '../../utils/index.js';

const ReportCard = ({ report, onSelect }) => {
  const { content, status, createdAt, user, product, seller_response } = report;

  return (
    <div
      onClick={onSelect}
      className="flex flex-col gap-4 p-4 border rounded-lg bg-white hover:shadow-sm transition cursor-pointer"
    >
      <div className="flex flex-row gap-2">
        {/* PRODUCT IMAGE */}
        <div className="w-20 h-20 flex-shrink-0">
          <img
            src={product?.image?.image_url}
            alt={product?.name}
            className="w-full h-full object-cover rounded border"
          />
        </div>

        <div className="flex-1 flex flex-col gap-2">
          {/* TITLE + STATUS */}
          <div className="flex justify-between gap-2">
            <h3 className="text-sm font-semibold text-gray-800 line-clamp-2">
              {product?.name}
            </h3>

            <span
              className={`text-xs px-2 py-0.5 rounded
              ${
                status === 'open'
                  ? 'bg-red-100 text-red-600'
                  : status === 'in_review'
                    ? 'bg-orange-100 text-orange-600'
                    : status === 'resolved'
                      ? 'bg-green-100 text-green-600'
                      : 'bg-gray-100 text-gray-600'
              }
            `}
            >
              {status === 'open' && 'Đang xử lý'}
              {status === 'in_review' && 'Đang xem xét'}
              {status === 'resolved' && 'Đã xử lý'}
              {status === 'closed' && 'Kết thúc'}
            </span>
          </div>

          {/* REPORT CONTENT */}
          <p className="text-left text-xs text-gray-700 bg-gray-50 p-2 rounded border-l-4 border-orange-500">
            {content}
          </p>

          {/* USER + TIME */}
          <div className="flex justify-between items-center text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <img
                src={user?.avatar?.image_url}
                className="w-6 h-6 rounded-full object-cover border"
              />
              <span className="font-medium text-gray-700">
                {user?.full_name || user?.username}
              </span>
            </div>

            <span>{FormatDatetime(createdAt)}</span>
          </div>
        </div>
      </div>
      {/* SELLER RESPONSE */}
      {seller_response && (
        <div className=" text-xs bg-green-50 border border-green-200 p-2 rounded text-left">
          <span className="font-semibold text-green-700">
            Phản hồi của bạn:
          </span>
          <p className="mt-1 text-green-700">{seller_response}</p>
        </div>
      )}
    </div>
  );
};

export default ReportCard;
