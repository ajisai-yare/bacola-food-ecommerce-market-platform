import { useSelector, useDispatch } from 'react-redux';
import { closeChat, openSellerChat } from '../../store/slice/authSlice.js';
// Components
import AccountDrawer from '../../components/ui/drawer/AccountDrawer.jsx';
import ChatBox from '../../components/chat/Chatbox.jsx';
// Icons
import { IoMdChatbubbles } from 'react-icons/io';

const UserLayout = ({ children }) => {
  const dispatch = useDispatch();
  const isOpen = useSelector((state) => state.auth.chat.isOpen);
  const handleClose = () => {
    dispatch(closeChat());
  };

  return (
    <div className="min-h-screen flex flex-row px-20">
      <AccountDrawer />
      <main className="flex-grow">
        {children}
        {!isOpen ? (
          <div>
            <button
              onClick={() => dispatch(openSellerChat())}
              className="fixed bottom-0 right-0 bg-sky-500 rounded w-[70px] h-[30px] text-xs text-white shadow-lg hover:bg-sky-600 flex items-center justify-center cursor-pointer"
            >
              <IoMdChatbubbles className=" font-bold mr-2" />
              Chat
            </button>
          </div>
        ) : (
          <ChatBox onClose={handleClose} />
        )}
      </main>
    </div>
  );
};
export default UserLayout;
