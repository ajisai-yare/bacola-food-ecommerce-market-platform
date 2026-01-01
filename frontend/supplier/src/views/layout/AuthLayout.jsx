import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const AuthLayout = ({ children }) => {
  const token = useSelector((state) => state.auth.token);

  if (token) {
    return <Navigate to="/" />;
  }
  return <div className="">{children}</div>;
};

export default AuthLayout;
