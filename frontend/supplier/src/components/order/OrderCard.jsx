import { Link } from 'react-router-dom';
import { FormatPrice } from '../../utils';

const OrderCard = ({ item, onSelect, isRefund }) => {
  const firstProduct = item?.order_details?.[0];

  const voucherDiscount =
    item?.voucher?.discount_type === 'amount'
      ? item?.voucher?.discount_value
      : item?.voucher?.discount_type === 'percent' &&
          item?.subtotal * (item?.voucher?.discount_value / 100) <
            item?.voucher?.discount_max_value
        ? item?.subtotal * (item?.voucher?.discount_value / 100)
        : item?.voucher?.discount_type === 'percent' &&
            item?.subtotal * (item?.voucher?.discount_value / 100) >=
              item?.voucher?.discount_max_value
          ? item?.voucher?.discount_max_value
          : 0;
  const commissionFee = item?.total_amount * 0.07; // 7% commission fee

  const handleSelect = (item) => {
    if (onSelect) onSelect(item);
  };

  return (
    <div>
      <div className="order-card w-full bg-white border border-gray-200 rounded-xs shadow-md p-2">
        {/* HEADER */}
        <div
          className="card-header flex items-center justify-between mb-1 cursor-pointer"
          onClick={() => handleSelect(item)}
        >
          <span className="font-semibold text-[0.65rem] flex items-center gap-2">
            <span className="font-theme-dosis "> # {item?._id}</span>
          </span>

          <span className=" flex items-center gap-2 font-semibold">
            <span className="font-medium text-[0.7rem]">Trạng thái:</span>
            {item?.status === 'processing'
              ? 'Đang xử lý'
              : item?.status === 'paid'
                ? 'Xác nhận thanh toán'
                : item?.status === 'shipping'
                  ? 'Đang giao hàng'
                  : item?.status === 'delivered'
                    ? 'Giao hàng thành công'
                    : item?.status === 'completed'
                      ? 'Đơn hàng đã hoàn thành'
                      : item?.status === 'cancelled'
                        ? 'Đơn hàng bị hủy'
                        : item?.status === 'returned' && !isRefund
                          ? 'Hoàn tiền trả hàng'
                          : item?.status === 'returned' && isRefund
                            ? item?.refund?.status === 'pending'
                              ? 'Chờ xử lý hoàn tiền'
                              : item?.refund?.status === 'rejected'
                                ? 'Từ chối hoàn tiền'
                                : item?.refund?.status === 'approved'
                                  ? 'Đã duyệt hoàn tiền'
                                  : item?.refund?.status === 'refunded'
                                    ? 'Đã hoàn tiền'
                                    : ''
                            : ''}
          </span>
        </div>

        {/* FIRST PRODUCT (main view) */}
        <div className="flex flex-col md:flex-row items-between justify-between bg-gray-50 rounded-xs p-2">
          <div className="product-image w-10 h-10 mr-2">
            <img
              src={
                firstProduct?.product?.images.map((img) =>
                  img.is_main ? img.image_url : ''
                )[0]
              }
              alt="Product"
              className="w-full h-full object-cover rounded"
            />
          </div>

          <div className="flex flex-grow justify-between items-start flex-col">
            <div className="text-gray-600 text-[0.675rem] font-medium">
              {firstProduct?.product?.name}
            </div>

            <div className="text-gray-800 flex items-end text-[0.65rem]">
              Số lượng: {firstProduct?.quantity}
            </div>
          </div>

          <div className="flex text-center items-center justify-center mt-4 md:mt-0">
            {firstProduct?.discount < 0 || !firstProduct?.discount ? (
              <div className="mt-2 text-right text-[0.65rem] font-semibold text-orange-600">
                {FormatPrice(firstProduct?.base_price)}
              </div>
            ) : (
              <div className="flex flex-row items-end gap-1">
                <span className="text-[0.55rem] text-gray-500 line-through">
                  {FormatPrice(firstProduct?.base_price)}
                </span>
                <span className="text-[0.65rem] font-semibold text-orange-600">
                  {FormatPrice(firstProduct?.discount)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* COLLAPSE BUTTON */}
        {/* <div className="mt-3 flex justify-end ">
          {item?.order_details?.length > 1 && (
            <button
              onClick={() => setOpen(!open)}
              className="text-[0.65rem] text-orange-600 hover:underline cursor-pointer"
            >
              {open
                ? 'Thu gọn'
                : `Xem thêm (${item.order_details.length - 1} sản phẩm)`}
            </button>
          )}
        </div> */}

        {/* COLLAPSE LIST */}
        {/* {open && (
          <div className="mt-3 rounded-xs">
            {item.order_details.slice(1).map((detail) => (
              <div
                key={detail._id}
                className="flex flex-col md:flex-row items-between justify-between bg-gray-50 rounded-xs p-2 last:border-0 mb-2"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={
                      detail.product?.images.map((img) =>
                        img.is_main ? img.image_url : ''
                      )[0]
                    }
                    alt=""
                    className="w-10 h-10 mr-2object-cover"
                  />
                  <div className="flex flex-grow justify-between items-start flex-col">
                    <div className="text-gray-600 text-[0.675rem] font-medium">
                      {detail.product?.name}
                    </div>

                    <div className="text-gray-800 flex items-end text-[0.65rem]">
                      Số lượng: {detail.quantity}
                    </div>
                  </div>
                </div>
                <div className="flex text-center items-center justify-center mt-4 md:mt-0">
                  {detail?.discount < 0 || !detail?.discount ? (
                    <div className="mt-2 text-right text-[0.65rem] font-semibold text-orange-600">
                      {FormatPrice(detail?.base_price)}
                    </div>
                  ) : (
                    <div className="flex flex-row items-end gap-1">
                      <span className="text-[0.55rem] text-gray-500 line-through">
                        {FormatPrice(detail?.base_price)}
                      </span>
                      <span className="text-[0.65rem] font-semibold text-orange-600">
                        {FormatPrice(detail?.discount)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )} */}

        {/* FOOTER */}
        <div className="flex flex-col items-end justify-end mt-4 border-t border-gray-200 pt-2">
          <div className="flex flex-row gap-3 text-right text-[0.65rem] border-b border-gray-200 pb-2 w-full justify-end  ">
            <div className="order-total text-[0.65rem] flex flex-row items-center justify-end">
              Tổng cộng:{' '}
              <div className="text-red-500 text-right ml-2">
                {FormatPrice(item?.subtotal)}
              </div>
            </div>
            <div className="order-voucher text-[0.65rem] flex flex-row items-center justify-end">
              Giảm giá từ voucher:{' '}
              <div className="text-red-500 text-right ml-2">
                {FormatPrice(voucherDiscount)}
              </div>
            </div>
            <div className="order-shippingfee text-[0.65rem] flex flex-row items-center justify-end">
              Phí vận chuyển:{' '}
              <div className="text-red-500 text-right ml-2">
                {FormatPrice(item?.shipping_fee)}
              </div>
            </div>
          </div>
          <div className="flex flex-col w-full">
            <div className="final-amount  text-[0.75rem] flex flex-row mt-1">
              <div className="w-4/5 text-right">Người mua thành tiền: </div>
              <div className="text-red-500 font-semibold text-right w-1/5">
                {FormatPrice(item?.total_amount)}
              </div>
            </div>
            <div className="commission-fee text-[0.75rem] flex flex-row mt-1">
              <div className="w-4/5 text-right">Phí sàn (7%): </div>
              <div className="text-red-500 font-semibold text-right w-1/5">
                - {FormatPrice(commissionFee)}
              </div>
            </div>
            <div className="final-amount font-semibold text-[0.8rem] flex flex-row mt-1">
              <div className="w-4/5 text-right">Doanh thu thực nhận: </div>
              <div className="text-red-500 font-semibold text-right w-1/5">
                {FormatPrice(item?.total_amount - commissionFee)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderCard;
