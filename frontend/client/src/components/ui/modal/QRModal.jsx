const QRModal = ({ item, isOpen, onClose, onSuccess }) => {
  if (!isOpen) return null;
  const handlePaymentClick = () => {
    window.open(item.paymentUrl, '_blank');
  };
  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div
        className="absolute inset-0 bg-black opacity-30 backdrop-blur-sm"
        onClick={onClose} // Bấm ra ngoài để tắt modal
      />

      {onSuccess ? (
        <div className="relative bg-white p-6 rounded-lg w-lg h-fit shadow-xl z-50flex flex-col">
          <h3 className="text-lg font-semibold mb-4">
            Quét QR VNPay để thanh toán
          </h3>
          <img src={item.qrCode} alt="QR Code" className="w-64 h-64 mx-auto" />
          <p className="text-sm text-gray-500 mt-3">
            Hoặc bạn có thể ấn vào nút bên dưới để thanh toán
          </p>
          <button
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg cursor-pointer hover:bg-red-600"
            onClick={() => handlePaymentClick()}
          >
            Ấn vào đây để thanh toán
          </button>
        </div>
      ) : (
        <div className="relative bg-white p-6 rounded-lg w-lg h-fit shadow-xl z-50flex flex-col">
          <h3 className="text-lg font-semibold mb-4">Thanh toán thành công</h3>
          <button
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg cursor-pointer hover:bg-red-600"
            onClick={onClose}
          >
            Đóng
          </button>
        </div>
      )}
    </div>
  );
};

export default QRModal;
