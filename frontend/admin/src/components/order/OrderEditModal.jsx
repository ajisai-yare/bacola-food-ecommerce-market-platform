import React, { useState } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';

// Components
import ProductImageCarousel from './ProductImageCarousel';

const OrderEditModal = ({ item, onSave, onClose }) => {
  const categories = [
    { id: 1, name: 'Rau củ tươi', value: 'rau_cu_tuoi' },
    { id: 2, name: 'Gia vị & Thảo mộc', value: 'gia_vi_thao_moc' },
    { id: 3, name: 'Trái cây tươi', value: 'trai_cay_tuoi' },
    { id: 4, name: 'Sữa tươi', value: 'sua_tuoi' },
    { id: 5, name: 'Phô mai', value: 'pho_mai' },
    { id: 6, name: 'Sữa đặc', value: 'sua_dac' },
    { id: 7, name: 'Bơ và Magarine', value: 'bo_va_magarine' },
    { id: 8, name: 'Sữa chua ăn', value: 'sua_chua_an' },
    { id: 9, name: 'Sữa chua uống', value: 'sua_chua_uong' },
    { id: 10, name: 'Yến mạch & Ngũ cốc', value: 'yen_mach_va_ngu_coc' },
    { id: 11, name: 'Thịt gà', value: 'thit_ga' },
    { id: 12, name: 'Thịt lợn', value: 'thit_lon' },
    { id: 13, name: 'Thịt bò', value: 'thit_bo' },
    { id: 14, name: 'Cá & Thủy sản khác', value: 'ca_va_thuy_san_khac' },
    { id: 15, name: 'Tôm & Hải sản khác', value: 'tom_va_hai_san_khac' },
    { id: 16, name: 'Nước khoáng', value: 'nuoc_khoang' },
    { id: 17, name: 'Nước ngọt', value: 'nuoc_ngot' },
    { id: 18, name: 'Nước ép', value: 'nuoc_ep' },
    { id: 19, name: 'Trà & Cà phê', value: 'tra_va_ca_phe' },
    { id: 20, name: 'Rượu & Bia', value: 'ruou_va_bia' },
    { id: 21, name: 'Snack', value: 'snack' },
    { id: 22, name: 'Kẹo', value: 'keo' },
    { id: 23, name: 'Bánh quy', value: 'banh_quy' },
    { id: 24, name: 'Bánh ngọt', value: 'banh_ngot' },
    { id: 25, name: 'Socola', value: 'socola' },
    { id: 26, name: 'Bánh đông các loại', value: 'banh_dong_cac_loai' },
    { id: 27, name: 'Thực phẩm chế biến sẵn', value: 'thuc_pham_che_bien_san' },
    {
      id: 28,
      name: 'Cá & Hải sản đông lạnh',
      value: 'ca_va_hai_san_dong_lanh',
    },
    { id: 29, name: 'Chả giò & Chả ram', value: 'cha_gio_va_cha_ram' },
    { id: 30, name: 'Chả lụa & Thịt nguội', value: 'cha_lua_va_thit_nuoi' },
    {
      id: 31,
      name: 'Xúc xích & Lạp xưởng tươi',
      value: 'xuc_xich_va_lap_xuong_tươi',
    },
    { id: 32, name: 'Bánh tráng', value: 'banh_trang' },
    { id: 33, name: 'Bột các loại', value: 'bot_cac_loai' },
    { id: 34, name: 'Cá hộp', value: 'ca_hop' },
    { id: 35, name: 'Thịt heo hộp', value: 'thit_heo_hop' },
    { id: 36, name: 'Cháo ăn liền', value: 'chao_an_lien' },
    { id: 37, name: 'Mì ăn liền', value: 'mi_an_lien' },
    { id: 38, name: 'Gạo & Gạo nếp', value: 'gao_va_gao_nep' },
  ];

  const users = [
    {
      id: 1,
      business_name: 'Công ty TNHH Thực phẩm Sạch Xanh',
      business_license: '0102030405',
      status: 'active',
    },
    {
      id: 2,
      business_name: 'Công ty Cổ phần Nông sản Việt',
      business_license: '0504030201',
      status: 'inactive',
    },
    {
      id: 3,
      business_name: 'Công ty TNHH Thực phẩm An Toàn',
      business_license: '1122334455',
      status: 'active',
    },
  ];

  const [orderData, setOrderData] = useState({
    id: item && item.id ? item.id : null,
    order_date: item && item.order_date ? item.order_date : '',
    status: item && item.status ? item.status : 'available',
    payment_method: item && item.payment_method ? item.payment_method : '',
    subtotal: item && item.subtotal ? item.subtotal : 0,
    discount: item && item.discount ? item.discount : 0,
    total_amount: item && item.total_amount ? item.total_amount : 0,
  });

  const [paymentData, setPaymentData] = useState({
    id: item && item.payment.id ? item.payment.id : null,
    amount: item && item.payment.amount ? item.payment.amount : 0,
    method: item && item.payment.method ? item.payment.method : '',
    status: item && item.payment.status ? item.payment.status : '',
    transaction_code:
      item && item.payment.transaction_code
        ? item.payment.transaction_code
        : '',
    bank_code: item && item.payment.bank_code ? item.payment.bank_code : '',
    card_number_masked:
      item && item.payment.card_number_masked
        ? item.payment.card_number_masked
        : '',
    paid_at: item && item.payment.paid_at ? item.payment.paid_at : '',
  });

  const [detailData, setDetailData] = useState({
    _id: item && item.detail._id ? item.detail._id : '',
    name: item && item.detail.name ? item.detail.name : '',
  });

  const [userData, setUserData] = useState({
    _id: item && item.user._id ? item.user._id : '',
    business_name:
      item && item.user.business_name ? item.user.business_name : '',
    business_license:
      item && item.user.business_license ? item.user.business_license : '',
    status: item && item.user.status ? item.user.status : '',
  });

  const [shipping_infoData, setShippingInfoData] = useState([
    ...(item && item.shipping_info ? item.shipping_info : []),
  ]);

  const [openSection, setOpenSection] = useState({
    order: true,
    payment: false,
    shipping_info: false,
    user: false,
    detail: false,
  });

  const handleChange = (objectName, name, value) => {
    if (objectName === 'order') {
      setOrderData((prev) => ({ ...prev, [name]: value }));
    } else if (objectName === 'payment') {
      setPaymentData((prev) => ({ ...prev, [name]: value }));
    } else if (objectName === 'detail') {
      setDetailData((prev) => ({ ...prev, [name]: value }));
    } else if (objectName === 'user') {
      setUserData((prev) => ({ ...prev, [name]: value }));
    } else if (objectName === 'shipping_info') {
      setShippingInfoData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!orderData.name || !orderData.payment || !orderData.stock) {
      alert('Vui lòng điền đầy đủ thông tin');
      return;
    }
    onSave({
      ...orderData,
      payment: Number(orderData.payment),
      stock: Number(orderData.stock),
    });
  };

  const toggleSection = (name) => {
    // Set the clicked section to its opposite value, others change to false
    setOpenSection((prev) => {
      const newState = { ...prev, [name]: !prev[name] };
      // Close all other sections
      Object.keys(newState).forEach((key) => {
        if (key !== name) newState[key] = false;
      });
      return newState;
    });
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      <div className="relative bg-white p-6 rounded-lg w-lg shadow-xl z-50">
        <h2 className="text-lg text-left font-semibold mb-6">
          {item ? 'Chỉnh sửa đơn hàng' : 'Thêm đơn hàng mới'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Info Section */}
          <div className="order-section">
            <div
              className="divider text-xs font-semibold mb-2 cursor-pointer"
              onClick={() => toggleSection('order')}
            >
              Thông tin đơn hàng
            </div>
            <AnimatePresence>
              {openSection.order && (
                <Motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className=" overflow-hidden"
                >
                  <div className="flex flex-col gap-1 mb-3">
                    <label className="text-left text-xs font-medium text-gray-700">
                      Mã đơn hàng
                    </label>
                    <input
                      type="text"
                      name="id"
                      value={orderData.id}
                      onChange={(event) =>
                        handleChange('order', 'id', event.target.value)
                      }
                      className="input input-xs w-full border"
                      disabled
                    />
                  </div>
                  <div className="flex flex-col gap-1 mb-3">
                    <label className="text-left text-xs font-medium text-gray-700">
                      Tên sản phẩm
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={orderData.name}
                      onChange={(event) =>
                        handleChange('order', 'name', event.target.value)
                      }
                      className="input input-xs w-full border"
                    />
                  </div>
                  <div className="flex flex-col gap-1 mb-3">
                    <label className="text-left text-xs font-medium text-gray-700">
                      Mô tả sản phẩm
                    </label>
                    <textarea
                      name="description"
                      value={orderData.description}
                      onChange={(event) =>
                        handleChange('order', 'description', event.target.value)
                      }
                      className="textarea textarea-xs w-full border"
                      placeholder="Mô tả sản phẩm"
                    ></textarea>
                  </div>
                  <div className="flex flex-row justify-between gap-2">
                    <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                      <div className="text-xs font-medium text-gray-700">
                        Số lượng tồn kho
                      </div>
                      <input
                        type="text"
                        name="gstock_qty"
                        value={orderData.gstock_qty}
                        onChange={(event) =>
                          handleChange(
                            'order',
                            'gstock_qty',
                            event.target.value
                          )
                        }
                        className="input input-xs w-full border"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                      <div className="text-xs font-medium text-gray-700">
                        Trạng thái
                      </div>
                      <select
                        name="status"
                        value={orderData.status}
                        onChange={(event) =>
                          handleChange('order', 'status', event.target.value)
                        }
                        className="select select-xs w-full border"
                      >
                        <option value="available">Còn hàng</option>
                        <option value="out_of_stock">Hết hàng</option>
                      </select>
                    </div>
                  </div>
                </Motion.div>
              )}
            </AnimatePresence>
          </div>
          {/* Price Section */}
          <div className="payment-section">
            <div
              className="divider text-xs font-semibold mb-2 cursor-pointer"
              onClick={() => toggleSection('payment')}
            >
              Giá sản phẩm
            </div>
            <AnimatePresence>
              {openSection.payment && (
                <Motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className=" overflow-hidden"
                >
                  <div className="flex flex-row justify-between gap-2">
                    <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                      <div className="text-xs font-medium text-gray-700">
                        Giá gốc (VNĐ)
                      </div>
                      <input
                        type="text"
                        name="base_payment"
                        value={paymentData.base_payment}
                        onChange={(event) =>
                          handleChange(
                            'payment',
                            'base_payment',
                            event.target.value
                          )
                        }
                        className="input input-xs w-full border"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                      <div className="text-xs font-medium text-gray-700">
                        Giá khuyến mãi (VNĐ)
                      </div>
                      <input
                        type="text"
                        name="discount_payment"
                        value={paymentData.discount_payment}
                        onChange={(event) =>
                          handleChange(
                            'payment',
                            'discount_payment',
                            event.target.value
                          )
                        }
                        className="input input-xs w-full border"
                      ></input>
                    </div>
                  </div>
                  <div className="flex flex-row justify-between gap-2">
                    <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                      <div className="text-xs font-medium text-gray-700">
                        Ngày áp dụng
                      </div>
                      <input
                        type="date"
                        name="start_date"
                        value={paymentData.start_date}
                        onChange={(event) =>
                          handleChange(
                            'payment',
                            'start_date',
                            event.target.value
                          )
                        }
                        className="input input-xs w-full border"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                      <div className="text-xs font-medium text-gray-700">
                        Ngày kết thúc
                      </div>
                      <input
                        type="date"
                        name="end_date"
                        value={paymentData.end_date}
                        onChange={(event) =>
                          handleChange(
                            'payment',
                            'end_date',
                            event.target.value
                          )
                        }
                        className="input input-xs w-full border"
                      ></input>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 mb-3 items-start justify-start">
                    <label className="label text-xs font-medium text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        name="is_active"
                        checked={paymentData.is_active}
                        onChange={(event) =>
                          handleChange(
                            'payment',
                            'is_active',
                            event.target.checked
                          )
                        }
                        className="checkbox checkbox-xs checkbox-primary"
                      />
                      Được áp dụng
                    </label>
                  </div>
                </Motion.div>
              )}
            </AnimatePresence>
          </div>
          {/* Category Section */}
          <div className="detail-section">
            <div
              className="divider text-xs font-semibold mb-2 cursor-pointer"
              onClick={() => toggleSection('detail')}
            >
              Danh mục
            </div>
            <AnimatePresence>
              {openSection.detail && (
                <Motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className=" overflow-hidden"
                >
                  <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                    <div className="text-xs font-medium text-gray-700">
                      Thuộc danh mục
                    </div>
                    <select
                      name="_id"
                      value={detailData._id}
                      onChange={(event) =>
                        handleChange('detail', '_id', event.target.value)
                      }
                      className="select select-xs w-full border"
                    >
                      <option value="">Chọn danh mục</option>
                      {categories.map((cat, index) => (
                        <option key={index} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </Motion.div>
              )}
            </AnimatePresence>
          </div>
          {/* Supplier Section */}
          <div className="user-section">
            <div
              className="divider text-xs font-semibold mb-2 cursor-pointer"
              onClick={() => toggleSection('user')}
            >
              Nhà cung cấp
            </div>
            <AnimatePresence>
              {openSection.user && (
                <Motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className=" overflow-hidden"
                >
                  <div className="flex-1 flex flex-col gap-1 mb-3 items-start justify-start">
                    <div className="text-xs font-medium text-gray-700">
                      Nhà cung cấp sản phẩm
                    </div>
                    <select
                      name="_id"
                      value={userData._id}
                      onChange={(event) =>
                        handleChange('user', '_id', event.target.value)
                      }
                      className="select select-xs w-full border"
                    >
                      <option value="">Chọn nhà cung cấp</option>
                      {users.map((sup, index) => (
                        <option key={index} value={sup.id}>
                          {sup.business_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </Motion.div>
              )}
            </AnimatePresence>
          </div>
          {/* Image Section */}
          <div className="shipping_info-section">
            <div
              className="divider text-xs font-semibold mb-2 cursor-pointer"
              onClick={() => toggleSection('shipping_info')}
            >
              Hình ảnh sản phẩm
            </div>
            <AnimatePresence>
              {openSection.shipping_info && (
                <Motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className=" overflow-hidden"
                >
                  <ProductImageCarousel shipping_info={shipping_infoData} />
                </Motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            >
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderEditModal;
