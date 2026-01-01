import { useState, useEffect } from 'react';
import { FormatDate } from '../../utils';
// Services
import InventoryService from '../../services/inventory.service';
// Icons

import { FaInfoCircle } from 'react-icons/fa';
import { FaRegPenToSquare } from 'react-icons/fa6';

const InventoryPanel = ({
  productId,
  productName,
  productImage,
  productStatus,
  onClose,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [isEditThreshold, setIsEditThreshold] = useState(false);
  const [type, setType] = useState('');
  const [orderDirection, setOrderDirection] = useState('desc');
  const [data, setData] = useState({
    type: 'import',
    qty: 0,
    note: '',
  });
  const [item, setItem] = useState({
    stock: 0,
    reserved: 0,
    threshold: 0,
    logs: [],
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setData((prev) => {
      const keys = name.split('.'); // ['price', 'base_price']

      const newState = { ...prev };
      let current = newState;

      // duyệt qua từng cấp và tạo bản sao an toàn
      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        current[key] = { ...current[key] };
        current = current[key];
      }

      // gán giá trị cuối cùng
      current[keys[keys.length - 1]] = value;

      return newState;
    });
  };

  const handleSave = async () => {
    try {
      if (!window.confirm('Bạn có chắc chắn muốn lưu thay đổi không?')) {
        return;
      }

      const inventoryService = new InventoryService();
      const inventoryPayload = {
        type: data.type,
        qty: data.qty,
        note: data.note,
        threshold: isEditThreshold ? parseInt(item.threshold, 10) : undefined,
        productStatus: productStatus,
      };
      const response = await inventoryService.updateInventory(
        productId,
        inventoryPayload
      );

      if (response.status === 'success') {
        fetchInventory();
        setData({
          type: 'import',
          qty: 0,
          note: '',
        });
        setIsEditThreshold(false);
        onSuccess();
      }
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };

  const fetchInventory = async (page = 1) => {
    try {
      setLoading(true);
      const inventoryService = new InventoryService();
      const response = await inventoryService.getInventoryByProductId(
        productId,
        {
          limit: 10,
          page: page,
          order_by: 'created_at',
          order_direction: orderDirection,
          type: type || undefined,
        }
      );
      if (response.status === 'success') {
        setItem(response.data.inventory);
        console.log('Fetched inventory:', response.data.inventory);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setIsEditThreshold(false);
    if (productId) {
      fetchInventory();
    }
  }, [productId]);

  useEffect(() => {
    if (productId) {
      fetchInventory();
    }
  }, [type, orderDirection]);
  return (
    <div className="text-[0.6rem] border rounded bg-gray-50 sticky top-[64px] px-2 ">
      {/* Close Button */}
      <div>
        <button
          onClick={onClose}
          title="Làm mới"
          className="absolute top-2 right-3 text-gray-600 hover:text-black cursor-pointer"
        >
          x
        </button>
      </div>
      <div className="space-y-4">
        {/* IMAGE */}
        {productImage ? (
          <div className="flex justify-center my-4 h-25 w-full overflow-hidden">
            <img
              src={productImage}
              alt={productName}
              className="object-cover "
            />
          </div>
        ) : (
          <div className="mb-12"></div>
        )}

        {/* DETAILS */}
        <div className="">
          <div className="border border-gray-200">
            <div className="flex flex-row items-start gap-2 my-1 px-4">
              <div className="font-semibold text-gray-700 w-1/3 text-left">
                Tên sản phẩm:
              </div>
              <div className="w-2/3 px-2 py-1 text-left">{productName}</div>
            </div>
            <div className="flex flex-row items-start gap-2 my-1 px-4">
              <div className="font-semibold text-gray-700 w-1/3 text-left">
                Tồn kho:
              </div>
              <div className="w-2/3 px-2 py-1 text-left">{item.stock}</div>
            </div>
            <div className="flex flex-row items-start gap-2 my-1 px-4">
              <div className="font-semibold text-gray-700 w-1/3 text-left">
                Đã đặt hàng:
              </div>
              <div className="w-2/3 px-2 py-1 text-left">{item.reserved}</div>
            </div>
            <div className="flex flex-row items-start gap-2 my-1 px-4">
              <div className="font-semibold text-gray-700 w-1/3 text-left">
                Ngưỡng cảnh báo:
              </div>
              {isEditThreshold ? (
                <input
                  type="text"
                  name="threshold"
                  value={item.threshold || 0}
                  onChange={(e) => handleInputChange(e.target.value)}
                  className="border border-gray-300 rounded focus:outline-none w-2/3 px-2 py-1 bg-gray-100"
                ></input>
              ) : (
                <div className="w-2/3 px-2 py-1 text-left flex items-center gap-2">
                  {item.threshold}
                  <FaRegPenToSquare
                    className="text-gray-500 hover:text-gray-700 cursor-pointer"
                    title="Chỉnh sửa ngưỡng cảnh báo"
                    onClick={() => setIsEditThreshold(true)}
                  />
                </div>
              )}
            </div>
          </div>
          {/*INVENTORY UPDATE */}
          <div
            className={`px-2 border border-gray-200 ${item.status === 'discontinued' ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="font-semibold text-gray-700 text-left my-2 uppercase ">
              Cập nhật tồn kho
            </div>
            <div className="flex flex-row items-center gap-2 my-1">
              <div className="w-1/3 text-left font-semibold">Hành động:</div>
              <select
                name="type"
                value={data.type}
                onChange={handleInputChange}
                className="border border-gray-300 rounded focus:outline-none w-2/3 px-2 py-1 bg-gray-100"
              >
                <option value="import">Nhập kho</option>
                <option value="export">Xuất kho</option>
                <option value="correction">Điều chỉnh</option>
              </select>
            </div>
            <div className="flex flex-row items-center gap-2 my-1">
              <div className="w-1/3 text-left font-semibold">Số lượng:</div>
              <input
                type="number"
                name="qty"
                value={data.qty}
                onChange={handleInputChange}
                className="border border-gray-300 rounded focus:outline-none w-2/3 px-2 py-1 bg-gray-100"
              ></input>
            </div>
            <div className="flex flex-row items-center gap-2 my-1">
              <div className="w-1/3 text-left font-semibold">Ghi chú:</div>
              <input
                type="text"
                name="note"
                value={data.note}
                onChange={handleInputChange}
                className="border border-gray-300 rounded focus:outline-none w-2/3 px-2 py-1 bg-gray-100"
              ></input>
            </div>
          </div>

          {/*BUTTONS */}
          <div className="flex justify-end mt-4 px-4">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 cursor-pointer"
            >
              Lưu thay đổi
            </button>
          </div>
          <div className="mt-4 mb-2 border border-gray-200">
            {/* INVENTORY HISTORY */}
            <div
              className={`border border-gray-200 ${item.status === 'discontinued' ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="w-full flex justify-between items-center px-2 ">
                <div className="text-xs font-semibold text-gray-700 text-left my-2 uppercase ">
                  Lịch sử tồn kho
                </div>
                <div className="flex flex-row items-center">
                  <div>
                    <select
                      value={orderDirection}
                      onChange={(e) => setOrderDirection(e.target.value)}
                      className=" border border-gray-300 rounded focus:outline-none p-1 mr-2"
                    >
                      <option value="desc">Mới nhất</option>
                      <option value="asc">Cũ nhất</option>
                    </select>
                  </div>
                  <div>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className=" border border-gray-300 rounded focus:outline-none p-1"
                    >
                      <option value="">Tất cả</option>
                      <option value="import">Nhập kho</option>
                      <option value="export">Xuất kho</option>
                      <option value="order_reserved">Đặt hàng</option>
                      <option value="order_released">Hủy đặt hàng</option>
                      <option value="correction">Điều chỉnh</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="border border-gray-300 px-2 py-1">Ngày</th>
                      <th className="border border-gray-300 px-2 py-1">
                        Hành động
                      </th>
                      <th className="border border-gray-300 px-2 py-1">
                        Số lượng
                      </th>
                      <th className="border border-gray-300 px-2 py-1">
                        Ghi chú
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {item?.logs
                      // 1. filter theo type nếu chọn
                      .filter((log) => !type || log.type === type)
                      // 2. sort theo orderDirection
                      .slice() // tạo bản sao mảng để không làm thay đổi mảng gốc
                      .sort((a, b) =>
                        orderDirection === 'desc'
                          ? new Date(b.created_at) - new Date(a.created_at)
                          : new Date(a.created_at) - new Date(b.created_at)
                      )
                      .map((log, index) => (
                        <tr key={index}>
                          <td className="border border-gray-300 px-2 py-1">
                            {FormatDate(log.created_at)}
                          </td>
                          <td className="border border-gray-300 px-2 py-1">
                            {log.type === 'import'
                              ? 'Nhập kho'
                              : log.type === 'export'
                                ? 'Xuất kho'
                                : log.type === 'order_reserved'
                                  ? 'Đặt hàng'
                                  : log.type === 'order_released'
                                    ? 'Hủy đặt hàng'
                                    : log.type === 'correction'
                                      ? 'Điều chỉnh'
                                      : log.type}
                          </td>
                          <td className="border border-gray-300 px-2 py-1">
                            {log.qty}
                          </td>
                          <td className="border border-gray-300 px-2 py-1">
                            <FaInfoCircle
                              title={log.note}
                              className="inline-block mr-1 text-gray-500"
                            />
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryPanel;
