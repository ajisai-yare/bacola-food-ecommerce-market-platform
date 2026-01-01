import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { cartUpdated } from '../store/slice/authSlice';
// Services
import CartItemService from '../services/cartitem.service';
import ShippingInfoService from '../services/shipping.service';
import PaymentService from '../services/payment.service';
import OrderService from '../services/order.service';
import OrderDetailService from '../services/orderDetail.service';

// Components
import OrderGroup from '../components/order/checkout/OrderGroup';

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 👉 Fetch cart items và format thành nhiều orders theo supplier
  const fetchCartOrders = async () => {
    try {
      const cartItemService = new CartItemService();
      const shippingInfoService = new ShippingInfoService();

      const cartRes = await cartItemService.getMyCartItemsToCheckout();
      console.log('Cart items for checkout:', cartRes);
      const defaultShippingRes =
        await shippingInfoService.getMyDefaultShippingInfo();

      const defaultShipping = defaultShippingRes?.data?.shippingInfo;

      const formatted = cartRes.data.cartItems.map((group) => ({
        supplier_id: group.supplier_id,
        display_name: group.supplier_display_name,
        items: group.items,
        receiverInfo: defaultShipping,
        payment: 'cod',
        voucher: {
          _id: null,
        },
        subtotal: calcSubtotal(group.items),
      }));

      setOrders(formatted);
    } catch (err) {
      console.error(err);
      toast.error('Không thể tải thông tin giỏ hàng.');
    }
  };

  const calcSubtotal = (items) => {
    let quantity = 0;
    let subtotal = 0;

    items.forEach((item) => {
      const price = item?.price?.discount_price || item?.price?.base_price;
      quantity += item.quantity;
      subtotal += price * item.quantity;
    });

    return {
      quantity,
      subtotal,
      shipping: subtotal >= 500000 ? 0 : 30000,
      voucher: 0,
    };
  };

  // 👉 Update order theo index
  const updateOrder = (index, data) => {
    const updated = [...orders];
    updated[index] = { ...updated[index], ...data };
    setOrders(updated);
  };

  // 👉 Handle tạo nhiều đơn hàng
  const handleCreateOrders = async () => {
    try {
      setLoading(true);
      for (const order of orders) {
        const amount =
          order.subtotal.subtotal +
          order.subtotal.shipping -
          order.subtotal.voucher;

        const paymentService = new PaymentService();
        const orderService = new OrderService();
        const orderDetailService = new OrderDetailService();

        // 1) Create payment
        const payRes = await paymentService.createCodPayment(amount);

        // 2) Create order
        let orderRes;
        if (payRes.status === 'success') {
          const orderPayload = {
            supplier_id: order.supplier_id,
            shipping_id: order.receiverInfo?._id,
            payment_id: payRes.data.payment._id,
            subtotal: order.subtotal.subtotal,
            discount: order.subtotal.voucher,
            shipping_fee: order.subtotal.shipping,
            total_amount: amount,
            voucher_id: order.voucher?._id || null,
          };
          orderRes = await orderService.createOrder(orderPayload);
        } else {
          toast.error('Thanh toán thất bại!');
          setLoading(false);
          return;
        }

        // 3) Create order details
        if (orderRes.status === 'success') {
          const orderId = orderRes.data.order._id;
          const orderDetailPayload = order.items.map((item) => ({
            product_id: item.product_id._id,
            quantity: item.quantity,
            base_price: item.price.base_price,
            discount: item.price.discount_price || null,
          }));
          const response = await orderDetailService.createOrderDetails(
            orderId,
            order.supplier_id,
            orderDetailPayload
          );

          if (response.status !== 'success') {
            toast.error('Tạo chi tiết đơn hàng thất bại!');
            setLoading(false);
            return;
          }
          const cartItemService = new CartItemService();
          await cartItemService.clearMyCart();
          dispatch(cartUpdated());
        }
      }
      toast.success('Tạo đơn hàng thành công!');
      navigate('/user/order');
    } catch (err) {
      console.error(err);
      toast.error('Tạo đơn hàng thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const onChangeReceiver = (index, info) => {
    updateOrder(index, { receiverInfo: info });
  };

  const onChangePayment = (index, value) => {
    updateOrder(index, { payment: value });
  };

  const onChangeVoucher = (index, voucher) => {
    const newVoucher = voucher;
    const subtotal = calcSubtotal(orders[index].items);
    let discount = 0;
    if (newVoucher) {
      discount =
        newVoucher.discount_type === 'percent' &&
        newVoucher.max_discount_value < subtotal.subtotal
          ? newVoucher.max_discount_value
          : newVoucher.discount_type === 'percent' &&
              newVoucher.max_discount_value >= subtotal.subtotal
            ? (newVoucher.discount_value / 100) * subtotal.subtotal
            : newVoucher.discount_value;
    }
    updateOrder(index, {
      voucher: newVoucher,
      subtotal: {
        ...subtotal,
        voucher: discount,
      },
    });
  };

  useEffect(() => {
    fetchCartOrders();
  }, []);

  return (
    <div className="checkout-container bg-gray-50 min-h-screen">
      <div
        className={`
    max-w-2xl flex flex-col items-center mx-auto p-4 ${loading ? 'opacity-50 pointer-events-none' : ''}`}
      >
        {orders.map((order, index) => (
          <div key={order.supplier_id} index={index} className="w-full mb-3">
            <OrderGroup
              order={order}
              index={index}
              onChangeVoucher={onChangeVoucher}
              onChangeReceiver={onChangeReceiver}
              onChangePayment={onChangePayment}
              subTotal={calcSubtotal(order.items)}
            />
          </div>
        ))}

        <button
          onClick={handleCreateOrders}
          disabled={loading}
          className="w-full bg-sky-500 hover:bg-sky-600 text-white px-3 py-2 rounded-lg mt-3 text-lg font-medium cursor-pointer"
        >
          {loading ? (
            <span className="loading loading-ring loading-sm"></span>
          ) : (
            'Đặt hàng'
          )}
        </button>
      </div>
    </div>
  );
};

export default CheckoutPage;
