import { Outlet } from 'react-router-dom';
// Redux
import { useSelector, useDispatch } from 'react-redux';
import { closeChat, openChat } from '../../store/slice/authSlice.js';
// Components
import NavigationDrawer from '../../components/common/NavigationDrawer.jsx';
import Header from '../partials/Header.jsx';
import ChatBox from '../../components/chat/ChatBox.jsx';
// Icons
import { IoMdChatbubbles } from 'react-icons/io';

const ProtectedLayout = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector((state) => state.auth.chat.isOpen);
  const handleClose = () => {
    dispatch(closeChat());
  };
  return (
    <div className="admin-layout min-h-screen">
      <Header />

      {/* Drawer fixed rồi, không cần nằm trong flex */}
      <NavigationDrawer />

      {/* Nội dung chính */}
      <div className="main-content ml-45">
        <Outlet />
        {!isOpen ? (
          <div>
            <button
              onClick={() => dispatch(openChat())}
              className="fixed bottom-0 right-0 bg-orange-500 rounded w-[70px] h-[30px] text-xs text-white shadow-lg hover:bg-orange-600 flex items-center justify-center cursor-pointer"
            >
              <IoMdChatbubbles className=" font-bold mr-2" />
              Chat
            </button>
          </div>
        ) : (
          <ChatBox onClose={handleClose} />
        )}
      </div>
    </div>
  );
};

export default ProtectedLayout;
