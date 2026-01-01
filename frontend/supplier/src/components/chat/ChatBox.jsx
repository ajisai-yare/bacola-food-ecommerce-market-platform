import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setConversationId } from '../../store/slice/authSlice';
import { getSocket } from '../../socket';

const ChatBox = ({ onClose }) => {
  const socket = getSocket();
  const dispatch = useDispatch();

  const seller = useSelector((state) => state.auth.user);
  const conversationId = useSelector((state) => state.auth.chat.conversationId);

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState('');

  const joinedRef = useRef(null);

  /* =============================
   * LOAD CONVERSATIONS (SELLER)
   * ============================= */
  useEffect(() => {
    if (!socket || !seller?._id) return;

    socket.emit('supplier:getConversations', {
      seller_id: seller._id,
    });

    socket.on('supplier:conversations', (data) => {
      setConversations(data || []);
      console.log('Conversations:', data);
    });

    return () => {
      socket.off('supplier:conversations');
    };
  }, [socket, seller]);

  /* =============================
   * CLICK CONVERSATION
   * ============================= */
  const handleSelectConversation = (conversation) => {
    setActiveConversation(conversation._id);
    dispatch(setConversationId(conversation._id));
    setMessages([]);

    // tránh join lại cùng room
    if (joinedRef.current !== conversation._id) {
      socket.emit('supplier:joinConversation', conversation._id);
      socket.emit('supplier:getMessages', conversation._id);
      joinedRef.current = conversation._id;
    }
  };

  /* =============================
   * SOCKET LISTENERS
   * ============================= */
  useEffect(() => {
    if (!socket) return;

    socket.on('supplier:messages', ({ messages }) => {
      setMessages(messages || []);
    });

    socket.on('chat:newMessage', (message) => {
      if (message.conversation_id === joinedRef.current) {
        setMessages((prev) => [...prev, message]);
        setConversations((prevConversations) => {
          // Cập nhật last_message cho cuộc hội thoại tương ứng
          return prevConversations.map((conv) =>
            conv._id === message.conversation_id
              ? { ...conv, last_message: message.content }
              : conv
          );
        });
      }
    });

    return () => {
      socket.off('supplier:messages');
      socket.off('chat:newMessage');
    };
  }, [socket]);

  /* =============================
   * SEND MESSAGE
   * ============================= */
  const handleSendMessage = () => {
    if (!content.trim() || !conversationId) return;

    socket.emit('supplier:sendMessage', {
      conversation_id: conversationId,
      seller_id: seller._id,
      content,
    });

    setContent('');
  };
  return (
    <div className="fixed bottom-0 right-0 w-[450px] h-[450px] bg-white rounded shadow-xl border flex-col z-[9999] text-[0.7rem]">
      {/* ===== LEFT: CONVERSATIONS ===== */}
      <div className="flex-1 flex flex-row border-t w-full h-full">
        <div className="w-40 flex-1 border-r overflow-y-auto">
          <div className="px-3 py-2 font-semibold border-b">Hội thoại</div>
          {conversations.map((c) => (
            <div
              key={c._id}
              onClick={() => handleSelectConversation(c)}
              className={`px-3 py-2 text-left cursor-pointer border-b hover:bg-gray-100 flex flex-row items-center gap-2 ${
                activeConversation === c._id ? 'bg-gray-100' : ''
              }`}
            >
              <div className="">
                <img
                  src={c.avatar?.image_url || '/default-avatar.png'}
                  alt="avatar"
                  className="w-8 h-8 rounded-full mb-1"
                />
              </div>
              <div>
                <div className="font-semibold truncate">
                  {c.user?.username || 'Khách hàng'}
                </div>
                <div className="text-gray-400 truncate w-20">
                  {c.last_message || 'Chưa có tin nhắn'}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ===== RIGHT: CHATBOX ===== */}
        <div className="flex-2 flex flex-col">
          {/* HEADER */}
          <div className="flex items-center justify-between px-3 py-2 border-b">
            <span className="font-semibold">Chat với khách hàng</span>
            <button onClick={onClose}>x</button>
          </div>

          {/* MESSAGES */}
          <div className="flex-1 px-3 py-2 space-y-2 overflow-y-auto">
            {messages.map((m) => (
              <div
                key={m._id}
                className={
                  m.sender_role === 'seller' ? 'text-right' : 'text-left'
                }
              >
                <div
                  className={`px-3 py-2 rounded inline-block ${
                    m.sender_role === 'seller' ? 'bg-orange-200' : 'bg-gray-200'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
          </div>

          {/* INPUT */}
          <div className="p-2 border-t flex gap-2">
            <input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Nhập tin nhắn..."
              className="flex-1 px-3 py-1 border rounded"
            />
            <button
              onClick={handleSendMessage}
              className="px-3 py-1 bg-orange-500 text-white rounded"
            >
              Gửi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;
