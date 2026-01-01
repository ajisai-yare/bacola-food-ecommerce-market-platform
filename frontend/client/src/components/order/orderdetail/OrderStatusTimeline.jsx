import { FormatDatetime } from '../../../utils';
import {
  FaCheckCircle,
  FaTruck,
  FaShoppingCart,
  FaCreditCard,
  FaBox,
} from 'react-icons/fa';

import { RiRefund2Line } from 'react-icons/ri';

const OrderStatusTimeline = ({ item }) => {
  const statusOrder = {
    processing: 1,
    paid: 2,
    shipping: 3,
    delivered: 4,
    completed: 6,
    returned: 5,
  };

  const isActive = (step) => {
    return statusOrder[item?.status] >= statusOrder[step];
  };

  return (
    <ul className="timeline">
      {/* ===== processing ===== */}
      <li>
        <div className="timeline-middle">
          <div
            className={`p-2 border-4 rounded-full ${
              isActive('processing')
                ? 'border-sky-400 text-sky-400'
                : 'border-gray-200 text-gray-400'
            }`}
          >
            <FaShoppingCart className="size-5" />
          </div>
        </div>
        <div className="timeline-end p-1 text-[0.65rem] w-27">
          Đơn hàng đã đặt
          {item?.order_date && (
            <div className="mt-1 text-[0.55rem] text-gray-400">
              {FormatDatetime(item.order_date)}
            </div>
          )}
        </div>
        <hr
          className={`!border-3 ${
            isActive('paid') ? '!border-sky-400' : '!border-gray-300'
          }`}
        />
      </li>

      {/* ===== paid ===== */}
      <li>
        <hr
          className={`!border-3 ${
            isActive('paid') ? '!border-sky-400' : '!border-gray-300'
          }`}
        />
        <div className="timeline-middle">
          <div
            className={`p-2 border-4 rounded-full ${
              isActive('paid')
                ? 'border-sky-400 text-sky-400'
                : 'border-gray-200 text-gray-400'
            }`}
          >
            <FaCreditCard className="size-5" />
          </div>
        </div>
        <div className="timeline-end p-1 text-[0.65rem] w-27">
          Đã xác nhận thông tin thanh toán
          {item?.paid_at && (
            <div className="mt-1 text-[0.55rem] text-gray-400">
              {FormatDatetime(item.paid_at)}
            </div>
          )}
        </div>
        <hr
          className={`!border-3 ${
            isActive('shipping') ? '!border-sky-400' : '!border-gray-300'
          }`}
        />
      </li>

      {/* ===== shipping ===== */}
      <li>
        <hr
          className={`!border-3 ${
            isActive('shipping') ? '!border-sky-400' : '!border-gray-300'
          }`}
        />
        <div className="timeline-middle">
          <div
            className={`p-2 border-4 rounded-full ${
              isActive('shipping')
                ? 'border-sky-400 text-sky-400'
                : 'border-gray-200 text-gray-400'
            }`}
          >
            <FaTruck className="size-5" />
          </div>
        </div>
        <div className="timeline-end p-1 text-[0.65rem] w-27">
          Đang vận chuyển
          {item?.shipped_at && (
            <div className="mt-1 text-[0.55rem] text-gray-400">
              {FormatDatetime(item.shipped_at)}
            </div>
          )}
        </div>
        <hr
          className={`!border-3 ${
            isActive('delivered') ? '!border-sky-400' : '!border-gray-300'
          }`}
        />
      </li>

      {/* ===== delivered ===== */}
      <li>
        <hr
          className={`!border-3 ${
            isActive('delivered') ? '!border-sky-400' : '!border-gray-300'
          }`}
        />
        <div className="timeline-middle">
          <div
            className={`p-2 border-4 rounded-full ${
              isActive('delivered')
                ? 'border-sky-400 text-sky-400'
                : 'border-gray-200 text-gray-400'
            }`}
          >
            <FaBox className="size-5" />
          </div>
        </div>
        <div className="timeline-end p-1 text-[0.65rem] w-27">
          Đã nhận được hàng
          {item?.delivered_at && (
            <div className="mt-1 text-[0.55rem] text-gray-400">
              {FormatDatetime(item.delivered_at)}
            </div>
          )}
        </div>
        <hr
          className={`!border-3 ${
            isActive('completed') || isActive('returned')
              ? '!border-sky-400'
              : '!border-gray-300'
          }`}
        />
      </li>

      {/* ===== returned ===== */}
      {item?.status === 'returned' && (
        <li>
          <hr
            className={`!border-3 ${
              isActive('returned') ? '!border-sky-400' : '!border-gray-300'
            }`}
          />
          <div className="timeline-middle">
            <div
              className={`p-2 border-4 rounded-full ${
                isActive('returned')
                  ? 'border-sky-400 text-sky-400'
                  : 'border-gray-200 text-gray-400'
              }`}
            >
              <RiRefund2Line className="size-5" />
            </div>
          </div>
          <div className="timeline-end p-1 text-[0.65rem] w-27">
            Hoàn tiền trả hàng
            {item?.returned_at && (
              <div className="mt-1 text-[0.55rem] text-gray-400">
                {FormatDatetime(item.returned_at)}
              </div>
            )}
          </div>
        </li>
      )}

      {/* ===== completed (ONLY when NOT returned) ===== */}
      {item?.status !== 'returned' && (
        <li>
          <hr
            className={`!border-3 ${
              isActive('completed') ? '!border-sky-400' : '!border-gray-300'
            }`}
          />
          <div className="timeline-middle">
            <div
              className={`p-2 border-4 rounded-full ${
                isActive('completed')
                  ? 'border-sky-400 text-sky-400'
                  : 'border-gray-200 text-gray-400'
              }`}
            >
              <FaCheckCircle className="size-5" />
            </div>
          </div>
          <div className="timeline-end p-1 text-[0.65rem] w-27">
            Đơn hàng đã hoàn thành
            {item?.completed_at && (
              <div className="mt-1 text-[0.55rem] text-gray-400">
                {FormatDatetime(item.completed_at)}
              </div>
            )}
          </div>
        </li>
      )}
    </ul>
  );
};

export default OrderStatusTimeline;
