import { useState } from 'react';

const useShow = () => {
  const [show, setShow] = useState(false);

  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);

  return { show, handleShow, handleClose };
};

export default useShow;
