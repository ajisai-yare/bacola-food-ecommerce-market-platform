import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiX } from 'react-icons/fi';
import { FaCircle, FaRegBell, FaBell } from 'react-icons/fa';
import { getSocket } from '../../socket/index.js';

const NotificationDropdown = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  const handleSeen = (notificationId, path) => {
    setOpen(false);
    const socket = getSocket();
    if (socket) {
      socket.emit('supplier:seenNotification', notificationId);
      setUnreadCount((prev) => (prev > 0 ? prev - 1 : 0));
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, seen: true } : n))
      );
    }
    navigate(path);
  };

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    // Fetch danh sách thông báo
    socket.emit('supplier:getNotifications');

    // Khi connect lại, yêu cầu fetch lại
    socket.on('connect', () => {
      setTimeout(() => {
        socket.emit('supplier:getNotifications');
      }, 100);
    });

    // Nhận danh sách thông báo
    const listHandler = (arr) => {
      if (!Array.isArray(arr)) return;
      setNotifications(arr);
      let count = 0;
      arr.forEach((n) => {
        if (!n.seen) count += 1;
      });
      setUnreadCount(count);
    };

    socket.on('supplier:notifications', listHandler);

    // ⭐⭐⭐ THÊM MỚI — LẮNG NGHE THÔNG BÁO REAL-TIME ⭐⭐⭐
    const newNotiHandler = (notification) => {
      console.log('New supplier notification received:', notification);

      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    };

    socket.on('supplier:newNotification', newNotiHandler);
    // ⭐⭐⭐ END ⭐⭐⭐

    return () => {
      socket.off('supplier:notifications', listHandler);
      socket.off('supplier:newNotification', newNotiHandler);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className="relative flex items-center p-2 rounded"
        onClick={() => setOpen(!open)}
      >
        {notifications?.length > 0 && unreadCount > 0 ? (
          <FaBell className={`text-md cursor-pointer text-gray-100`} />
        ) : (
          <FaRegBell className="text-md cursor-pointer text-gray-100" />
        )}
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1">
            <FaCircle className="text-[0.4rem] text-gray-500" />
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
              className="text-xs text-gray-500 hover:text-orange-600 cursor-pointer"
              onClick={() => {
                setNotifications((prev) =>
                  prev.map((n) => ({ ...n, seen: true }))
                );
                setUnreadCount(0);
                const socket = getSocket();
                if (socket) socket.emit('supplier:seenNotifications');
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
              className={`flex px-3 py-1 gap-1 border-b hover:bg-gray-100 cursor-pointer ${n.seen ? '' : 'bg-gray-50'}`}
            >
              <div className={`flex-1`}>
                <div className="flex items-start justify-between">
                  <div className={`flex flex-col text-left `}>
                    <div className="text-[0.7rem] font-semibold text-gray-900">
                      {n.title}
                    </div>
                    <div className="text-[0.65rem] text-gray-900 mt-1">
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
            href="/supplier/notifications"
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
