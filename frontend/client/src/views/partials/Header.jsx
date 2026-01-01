import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { generalSettingUpdate } from '../../../../admin/src/store/slice/authSlice';
import SettingService from '../../services/setting.service';
import HeaderTop from '../../components/header/HeaderTop';
import HeaderMiddle from '../../components/header/HeaderMiddle';
import HeaderBottom from '../../components/header/HeaderBottom';

const Header = () => {
  const dispatch = useDispatch();
  const generalSettings = useSelector((state) => state.auth.general);

  const fetchGeneralSettings = async () => {
    try {
      const settingService = new SettingService();
      const response = await settingService.getSettings();
      if (response.status === 'success') {
        console.log('General settings fetched:', response);
        dispatch(generalSettingUpdate(response.data.general));
      }
    } catch (error) {
      console.error('Failed to fetch general settings:', error);
    }
  };

  useEffect(() => {
    fetchGeneralSettings();
  }, []); // Dependency array includes generalSettings to refetch if it changes
  return (
    <header className="header">
      <HeaderTop site_phone={generalSettings?.site_phone} />
      <HeaderMiddle />
      <HeaderBottom />
    </header>
  );
};

export default Header;
