import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setConversationId } from '../../store/slice/authSlice';
import { getSocket } from '../../socket';

const ChatBox = ({ onClose }) => {
  const socket = getSocket();
  const dispatch = useDispatch();

  const seller = useSelector((state) => state.auth.chat.supplier);
  const conversationId = useSelector((state) => state.auth.chat.conversationId);

  const [content, setContent] = useState('');
  const [messages, setMessages] = useState([]);

  const joinedRef = useRef(false);

  /* =============================
   * SEND MESSAGE
   * ============================= */
  const handleSendMessage = () => {
    if (!content.trim()) return;

    socket.emit('user:sendMessage', {
      conversation_id: conversationId || null,
      seller_id: seller._id,
      content,
      type: 'seller',
    });

    setContent('');
  };

  /* =============================
   * INIT JOIN + LOAD MESSAGE
   * ============================= */
  useEffect(() => {
    if (!socket || !conversationId || joinedRef.current) return;

    socket.emit('user:joinConversation', conversationId);
    socket.emit('user:getMessages', conversationId);

    joinedRef.current = true;
  }, [conversationId, socket]);

  /* =============================
   * SOCKET LISTENERS
   * ============================= */
  useEffect(() => {
    if (!socket) return;

    // Khi BE tạo conversation lần đầu
    socket.on('chat:conversationReady', ({ conversation_id }) => {
      dispatch(setConversationId(conversation_id));

      socket.emit('user:joinConversation', conversation_id);
      socket.emit('user:getMessages', conversation_id);

      joinedRef.current = true;
    });

    // Load message cũ
    socket.on('user:messages', ({ messages }) => {
      setMessages(messages || []);
    });

    // Realtime message
    socket.on('chat:newMessage', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.off('chat:conversationReady');
      socket.off('user:messages');
      socket.off('chat:newMessage');
      joinedRef.current = false;
    };
  }, [socket, dispatch]);

  return (
    <div className="fixed bottom-0 right-0 w-[300px] h-[420px] bg-white rounded shadow-xl border flex z-[9999] text-[0.65rem]">
      <div className="flex-1 flex flex-col">
        {/* ===== HEADER ===== */}
        <div className="flex items-center justify-between px-3 py-2 border-b">
          <span className="font-semibold">
            {seller?.display_name || 'Người bán'}
          </span>
          <button onClick={onClose} className="cursor-pointer">
            x
          </button>
        </div>

        {/* ===== MESSAGES ===== */}
        <div className="flex-1 px-3 py-2 space-y-2 overflow-y-auto">
          {messages.map((m) => (
            <div
              key={m._id}
              className={m.sender_role === 'user' ? 'text-right' : 'text-left'}
            >
              <div
                className={`px-3 py-2 rounded inline-block ${
                  m.sender_role === 'user' ? 'bg-sky-200' : 'bg-gray-100'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
        </div>

        {/* ===== INPUT ===== */}
        <div className="p-2 border-t flex gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Nhắn tin cho shop..."
            className="px-3 py-1 flex-1"
          />
          <button
            onClick={handleSendMessage}
            className="px-2 py-1 bg-sky-500 text-white rounded hover:bg-sky-600"
          >
            Gửi
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;
