import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
// Services
import ShippingInfoService from '../../services/shipping.service';
// Component
import AddressModal from '../../components/ui/modal/AddressModal';

// Icon
import { AiOutlinePlus } from 'react-icons/ai';

const AddressPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [addresses, setAddresses] = useState([]);

  const handleSelectAddress = (address) => {
    setSelectedAddress(address);
    setIsAddModalOpen(true);
  };

  const handleUpdate = async (data) => {
    try {
      const shippingInfoService = new ShippingInfoService();
      if (data._id) {
        // Update existing address
        const response = await shippingInfoService.updateMyShippingInfo(
          data._id,
          data
        );
        if (response.status === 'success') {
          fetchAddresses();
          toast.success('Cập nhật địa chỉ thành công!');
        }
      } else {
        // Add new address
        const response = await shippingInfoService.addMyShippingInfo(data);
        if (response.status === 'success') {
          fetchAddresses();
          toast.success('Thêm địa chỉ thành công!');
        }
      }
    } catch (error) {
      console.error('Error updating address:', error);
      toast.error('Có lỗi xảy ra khi cập nhật địa chỉ.');
    }
  };

  const handleDelete = async (address) => {
    try {
      if (address.is_default) {
        toast.error('Không thể xóa địa chỉ mặc định!');
        return;
      }
      const shippingInfoService = new ShippingInfoService();
      const response = await shippingInfoService.deleteMyShippingInfo(
        address._id
      );
      if (response.status === 'success') {
        fetchAddresses();
        toast.success('Xóa địa chỉ thành công!');
      }
    } catch (error) {
      console.error('Error deleting address:', error);
      toast.error('Có lỗi xảy ra khi xóa địa chỉ.');
    }
  };

  const fetchAddresses = async () => {
    try {
      const shippingInfoService = new ShippingInfoService();
      const response = await shippingInfoService.getMyShippingInfos();
      const sorted = response?.data?.shippingInfos.sort(
        (a, b) => b.is_default - a.is_default
      );
      setAddresses(sorted || []);
      setSelectedAddress(null);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  return (
    <div className="flex flex-row md:gap-4 px-20">
      <div className="size-fit bg-white flex flex-col justify-center py-5 md:col-span-5">
        <div className="flex flex-col items-start justify-around sm:w-lg md:w-2xl  bg-white shadow-sm rounded-xs py-3 px-8">
          {/* Header */}
          <div className="flex flex-row justify-between items-center w-full">
            <span className="text-md">Địa Chỉ Của Tôi</span>
            <button
              className="bg-sky-500 hover:bg-sky-600 text-white px-3 py-2 rounded-xs flex items-center text-xs cursor-pointer"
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
          <div className="space-y-4 text-[0.65rem] w-full">
            {addresses.map((item) => (
              <div key={item.id} className="border-b pb-4">
                <div className="flex justify-between">
                  <div>
                    <div className="flex flex-wrap text-gray-800">
                      <div className="text-[0.7rem]">{item.receiver_name}</div>
                      <div className="mx-2 text-gray-300">|</div>
                      <div className="text-gray-500">{item.phone}</div>
                    </div>
                    <div className="text-gray-700 text-left mt-1 overflow-hidden text-ellipsis">
                      {item.address}
                    </div>

                    <div className="mt-1 flex gap-2">
                      {item.is_default && (
                        <span className="px-3 py-1 border border-sky-500 text-sky-500 rounded-xs">
                          Mặc định
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-end space-y-1">
                    <div className="flex gap-3 text-sky-600">
                      <button
                        className="cursor-pointer"
                        onClick={() => handleSelectAddress(item)}
                      >
                        Cập nhật
                      </button>
                      {!item.default && (
                        <button
                          className="cursor-pointer"
                          onClick={() => handleDelete(item)}
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                    {!item.is_default && (
                      <button
                        className="bg-sky-500 hover:bg-sky-600 text-white px-3 py-1 rounded-xs mt-1 cursor-pointer text-[0.65rem]"
                        onClick={() =>
                          handleUpdate({ ...item, is_default: true })
                        }
                      >
                        Thiết lập mặc định
                      </button>
                    )}
                  </div>
                </div>
                {isAddModalOpen && (
                  <AddressModal
                    receiverInfo={selectedAddress}
                    onClose={() => setIsAddModalOpen(false)}
                    onUpdate={handleUpdate}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
        {/* 
        {isDeleteModalOpen && (
          <DeleteModal
            onClose={() => setIsDeleteModalOpen(false)}
            onDelete={() => handleDeleteAddress(selectedAddress.id)}
            itemType="địa chỉ"
          />
        )} */}
      </div>
    </div>
  );
};

export default AddressPage;
