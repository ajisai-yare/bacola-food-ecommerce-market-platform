import { PiPhoneCall } from 'react-icons/pi';
import { FaFacebookF, FaTwitter, FaYoutube } from 'react-icons/fa6';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const FooterBottom = () => {
  const generalSettings = useSelector((state) => state.auth.general);
  return (
    <div className="footer-bottom w-full px-20 pt-10 bg-white gap-10">
      <div className="footer-bottom-contact w-full flex flex-row items-center justify-between">
        <div className="footer-phone flex flex-row items-center justify-between gap-5">
          <div className="footer-contact__item contact-icon border border-neutral-400 p-2 rounded-full">
            <PiPhoneCall className="text-2xl"></PiPhoneCall>
          </div>
          <div className="flex flex-col items-start justify-center">
            <div className="footer-contact__item">
              <span className="text-xl font-semibold tracking-wider">
                {generalSettings?.site_phone || '-'}
              </span>
            </div>
            <div className="footer-contact__item">
              <span className="text-xs text-neutral-500">
                Giờ làm việc: 7:00 - 22:00
              </span>
            </div>
          </div>
        </div>
        <div className="footer-social flex flex-row items-center justify-between gap-5">
          <div className="footer-social__content flex flex-col items-end justify-center gap-1">
            <div className="content-title text-md font-semibold">
              Kết nối với chúng tôi:
            </div>
            <div className="content-subtitle text-xs text-neutral-500">
              Cập nhật chương trình khuyến mã hấp dẫn
            </div>
          </div>
          <div className="footer-social__icons flex flex-row items-center justify-between gap-3 text-indigo-900">
            <Link
              to={generalSettings?.facebook || '#'}
              className="social-icon border border-neutral-400 p-2 rounded-full"
            >
              <FaFacebookF className="text-md"></FaFacebookF>
            </Link>
            <Link
              to={generalSettings?.twitter || '#'}
              className="social-icon border border-neutral-400 p-2 rounded-full"
            >
              <FaTwitter className="text-md"></FaTwitter>
            </Link>
            <Link
              to={generalSettings?.youtube || '#'}
              className="social-icon border border-neutral-400 p-2 rounded-full"
            >
              <FaYoutube className="text-md"></FaYoutube>
            </Link>
          </div>
        </div>
      </div>
      <div className="footer-copyright w-full border-t border-neutral-300">
        <div className="copyright-text text-xs text-neutral-500 p-5">
          {generalSettings?.copyright || '-'}
        </div>
      </div>
    </div>
  );
};

export default FooterBottom;
