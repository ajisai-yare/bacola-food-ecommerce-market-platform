import FooterTop from '../../components/footer/FooterTop';
import FooterMiddle from '../../components/footer/FooterMiddle';
import FooterBottom from '../../components/footer/FooterBottom';
const Footer = () => {
  return (
    <footer className="footer gap-y-0">
      <FooterTop></FooterTop>
      <FooterMiddle></FooterMiddle>
      <FooterBottom></FooterBottom>
    </footer>
  );
};

export default Footer;
