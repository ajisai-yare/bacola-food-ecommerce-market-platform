import React, { useState } from 'react';
// Component
import AccountDrawer from '../../components/ui/drawer/AccountDrawer';
import AddressModal from '../../components/ui/modal/AddressModal';
import DeleteModal from '../../components/ui/modal/DeleteModal';

// Icon
import { AiOutlinePlus } from 'react-icons/ai';

const AddressPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      name: 'Nguyễn Thị Cẩm Tú',
      phone: '(+84) 925 759 158',
      address:
        'Ký túc xá A ĐHCT, Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ',
      default: true,
    },
    {
      id: 2,
      name: 'Nguyễn Thị Cẩm Tú',
      phone: '(+84) 925 759 158',
      address: 'Trường THPT Lai Vung 2, Xã Tân Hòa, Huyện Lai Vung, Đồng Tháp',
      default: false,
    },
    {
      id: 3,
      name: 'Thư Đặng',
      phone: '(+84) 397 179 736',
      address: 'Đường Cầu Ông Tính, Xã Tân Hòa, Huyện Lai Vung, Đồng Tháp',
      default: false,
    },
  ]);

  const handleUpdateModalOpen = (address) => {
    setSelectedAddress(address);
    setIsUpdateModalOpen(true);
  };

  const handleUpdateAddress = (updatedInfo) => {
    setAddresses((prevAddresses) => {
      const existingIndex = prevAddresses.findIndex(
        (addr) => addr.id === updatedInfo.id
      );
      if (existingIndex !== -1) {
        const updatedAddresses = [...prevAddresses];
        updatedAddresses[existingIndex] = {
          ...updatedAddresses[existingIndex],
          ...updatedInfo,
        };
        return updatedAddresses;
      }
      return prevAddresses;
    });
    setSelectedAddress(null);
  };

  const handleDeleteAddress = (addressId) => {
    setAddresses((prevAddresses) =>
      prevAddresses.filter((addr) => addr.id !== addressId)
    );
    setSelectedAddress(null);
  };

  const handleDeleteModalOpen = (address) => {
    setSelectedAddress(address);
    setIsDeleteModalOpen(true);
  };

  const handleChangeDefaultAddress = (addressId) => {
    setAddresses((prevAddresses) =>
      prevAddresses.map((addr) => ({
        ...addr,
        default: addr.id === addressId,
      }))
    );
  };

  return (
    <div className="flex flex-row md:gap-4 bg-gray-50">
      <AccountDrawer />
      <div className="size-fit bg-gray-50 flex flex-col justify-center py-5 md:col-span-5">
        <div className="flex flex-col items-between justify-around sm:w-lg md:w-2xl lg:w-3xl bg-white shadow-sm rounded-md py-5 px-8">
          {/* Header */}
          <div className="flex justify-between items-center">
            <span className="text-lg">Hồ Sơ Của Tôi</span>
            <button
              className="btn btn-sm btn-primary"
              onClick={() => setIsAddModalOpen(true)}
            >
              <AiOutlinePlus size={16} className="mr-1" />
              Thêm địa chỉ mới
            </button>
          </div>

          <div className="divider" />
          {isAddModalOpen && (
            <AddressModal
              receiverInfo={null}
              onUpdate={null}
              isOpen={isAddModalOpen}
              onClose={() => setIsAddModalOpen(false)}
            />
          )}
          {/* List of addresses */}
          <div className="space-y-6">
            {addresses.map((item) => (
              <div key={item.id} className="border-b pb-4">
                <div className="flex justify-between">
                  <div>
                    <div className="flex flex-wrap text-gray-800">
                      <div className="">{item.name}</div>
                      <div className="mx-2 text-gray-300">|</div>
                      <div className="text-gray-500 text-sm">{item.phone}</div>
                    </div>
                    <div className="text-gray-700 text-left text-sm mt-1 overflow-hidden text-ellipsis">
                      {item.address}
                    </div>

                    <div className="mt-1 flex gap-2">
                      {item.default && (
                        <span className="px-2 py-0.5 text-xs border border-red-500 text-red-500 rounded">
                          Mặc định
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-end space-y-1">
                    <div className="flex gap-3 text-sky-600 text-sm">
                      <button
                        className="cursor-pointer"
                        onClick={() => handleUpdateModalOpen(item)}
                      >
                        Cập nhật
                      </button>
                      {!item.default && (
                        <button
                          className="cursor-pointer"
                          onClick={handleDeleteModalOpen}
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                    {!item.default && (
                      <button
                        className="btn btn-sm btn-warning mt-1"
                        onClick={() => handleChangeDefaultAddress(item.id)}
                      >
                        Thiết lập mặc định
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {isUpdateModalOpen && (
          <AddressModal
            receiverInfo={selectedAddress}
            onUpdate={handleUpdateAddress}
            isOpen={isUpdateModalOpen}
            onClose={() => setIsUpdateModalOpen(false)}
          />
        )}
        {isDeleteModalOpen && (
          <DeleteModal
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            onDelete={() => handleDeleteAddress(selectedAddress.id)}
            itemType="địa chỉ"
          />
        )}
      </div>
    </div>
  );
};

export default AddressPage;
