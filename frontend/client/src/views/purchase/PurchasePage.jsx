import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
// Services
import OrderService from '../../services/order.service.js';
// Component
import OrderCard from '../../components/order/order-list/OrderCard';

const PurchasePage = () => {
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [items, setItems] = useState([]);

  const statuses = [
    {
      name: 'Đang xử lý',
      value: 'processing',
    },
    {
      name: 'Đang vận chuyển',
      value: 'shipping',
    },
    {
      name: 'Đã giao hàng',
      value: 'delivered',
    },
    { name: 'Hoàn thành', value: 'completed' },
    {
      name: 'Đã huỷ',
      value: 'cancelled',
    },
    {
      name: 'Hoàn tiền',
      value: 'refund',
    },
  ];

  const fetchItems = async () => {
    setLoading(true);
    try {
      const orderService = new OrderService();
      const response = await orderService.getMyOrders();
      setItems(response?.data?.orders);
    } catch (error) {
      console.error('Error fetching items:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div className="flex flex-row md:gap-4 bg-gray-50 px-20">
      <div className=" mx-auto bg-white my-3 flex flex-col items-center border-b">
        <div className="w-full">
          <div className="flex flex-row items-center justify-around sm:w-lg md:w-2xl bg-white m-2">
            <div role="tablist" className="tabs tabs-border  gap-0 p-0">
              <div
                role="tab"
                className={`tab !text-xs hover:text-sky-600 ${
                  selectedStatus === null ? 'tab-active text-sky-600' : ''
                }`}
                onClick={() => setSelectedStatus(null)}
              >
                Tất cả
              </div>
              {statuses.map((status) => (
                <div
                  key={status.value}
                  role="tab"
                  className={`tab !text-xs hover:text-sky-600 ${
                    selectedStatus?.value === status.value
                      ? 'tab-active text-sky-600'
                      : ''
                  }`}
                  onClick={() => setSelectedStatus(status)}
                >
                  {status.name}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-center items-center">
            {!loading &&
              items.length > 0 &&
              items
                .filter((order) =>
                  selectedStatus ? order.status === selectedStatus.value : true
                )
                .map((order) => (
                  <OrderCard
                    key={order._id}
                    item={order}
                    onSuccess={fetchItems}
                  />
                ))}

            {items.length === 0 && !loading && (
              <div className="flex flex-col justify-center items-center my-10">
                <h3 className="text-lg font-medium mb-4">
                  Không tìm thấy đơn hàng
                </h3>
              </div>
            )}

            {loading && (
              <div className="flex flex-col justify-center items-center my-10">
                <div className="loader ease-linear rounded-full border-8 border-t-8 border-gray-200 h-16 w-16"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchasePage;
