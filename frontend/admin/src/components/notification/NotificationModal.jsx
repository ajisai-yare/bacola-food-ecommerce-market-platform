import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiBell, FiX } from 'react-icons/fi';
import { FaCircle } from 'react-icons/fa';
import { getSocket } from '../../socket/index.js';

// sample thumbnail (file bạn upload)
const SAMPLE_IMAGE = '/mnt/data/ad2a0568-5316-4a8f-8f93-94014fd10aab.png';

const NotificationDropdown = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  const handleSeen = (notificationId, path) => {
    setOpen(false);
    // Gọi socket để đánh dấu thông báo đã xem
    const socket = getSocket();
    if (socket) {
      socket.emit('admin:seenNotification', notificationId);
      setUnreadCount((prev) => (prev > 0 ? prev - 1 : 0));
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, seen: true } : n))
      );
    }
    navigate(path);
  };

  useEffect(() => {
    const socket = getSocket();
    if (!socket) {
      // socket chưa init (user chưa login) — an toàn: không làm gì
      return;
    }

    // khi connect lần đầu, yêu cầu server gửi thông báo chưa đọc
    const onConnect = () => {
      console.log('Socket connected (dropdown):', socket.id);
      socket.emit('admin:getNotifications');
    };

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      setTimeout(() => {
        socket.emit('admin:getNotifications');
      }, 100);
    });

    const newSupplierHandler = (data) => {
      console.log('New supplier activated notification received:', data);
      const newNoti = data.notification;

      setNotifications((prev) => [newNoti, ...prev]);
      notifications.map((n) =>
        !n.seen ? setUnreadCount((prev) => prev + 1) : null
      );
    };

    const listHandler = (arr) => {
      if (!Array.isArray(arr)) return;
      // ensure thumbnail
      const mapped = arr.map((n) => ({
        ...n,
        thumbnail: n.metadata?.thumbnail || SAMPLE_IMAGE,
      }));
      setNotifications((prev) => [...mapped, ...prev]);
      setUnreadCount((prev) => prev + mapped.length);
    };

    socket.on('admin:newSupplierActivated', newSupplierHandler);
    socket.on('admin:notifications', listHandler);

    return () => {
      socket.off('connect', onConnect);
      socket.off('admin:newSupplierActivated', newSupplierHandler);
      socket.off('admin:notifications', listHandler);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className="relative flex items-center p-2 rounded"
        onClick={() => setOpen(!open)}
      >
        <FiBell
          className={`text-md cursor-pointer ${unreadCount > 0 ? 'text-green-600' : 'text-gray-600'}`}
        />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1">
            <FaCircle className="text-[0.4rem] text-green-500" />
          </span>
        )}
      </button>

      <div
        className={`${open ? 'block' : 'hidden'} absolute right-0 mt-2 w-96 bg-white shadow-md rounded border overflow-hidden z-50`}
      >
        <div className="flex items-center justify-between px-3 py-2 border-b">
          <div className="flex items-baseline gap-2">
            <h3 className="text-[0.725rem] text-gray-600 ">
              Thông Báo Mới Nhận
            </h3>
            <span className="text-[0.7rem] text-gray-400">
              {unreadCount} mới
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="text-xs text-gray-500 hover:text-green-600 cursor-pointer"
              onClick={() => {
                // mark all read locally + notify server
                setNotifications((prev) =>
                  prev.map((n) => ({ ...n, seen: true }))
                );
                setUnreadCount(0);
                const socket = getSocket();
                if (socket) socket.emit('admin:seenNotifications');
              }}
            >
              Đánh dấu đã đọc
            </button>
            <button
              title="Đóng"
              onClick={() => setOpen(false)}
              className="rounded cursor-pointer"
            >
              <FiX />
            </button>
          </div>
        </div>

        <div className="max-h-80 overflow-auto">
          {notifications.length === 0 && (
            <div className="p-4 text-center text-sm text-gray-500">
              Chưa có thông báo nào
            </div>
          )}

          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => handleSeen(n._id, n.fe_url)}
              className={`flex px-3 py-1 gap-1 border-b hover:bg-gray-100 cursor-pointer`}
            >
              <div className={`flex-1`}>
                <div className="flex items-start justify-between">
                  <div className={`flex flex-col text-left `}>
                    <div className="text-[0.7rem] font-semibold">{n.title}</div>
                    <div className="text-[0.65rem] text-gray-500 mt-1">
                      {n.message}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="py-1 border-t text-center">
          <a
            href="/admin/notifications"
            className="text-sm text-gray-700 hover:text-green-600"
          >
            Xem tất cả
          </a>
        </div>
      </div>
    </div>
  );
};

export default NotificationDropdown;
