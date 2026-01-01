import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
// Services
import UserService from '../../services/user.service';
import ImageService from '../../services/image.service';
// Redux actions
import { userUpdated } from '../../store/slice/authSlice';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const [user, setUser] = useState({
    username: '',
    email: '',
    phone: '',
    full_name: '',
    gender: 'male',
    dob: '',
  });

  const [dobError, setDobError] = useState('');
  const [avatar, setAvatar] = useState('/default-avt.jpg');

  const getDobLimits = () => {
    const today = new Date();

    // Max = nhỏ nhất là 10 tuổi
    const max = new Date();
    max.setFullYear(today.getFullYear() - 10);

    // Min = lớn nhất là 100 tuổi
    const min = new Date();
    min.setFullYear(today.getFullYear() - 100);

    return {
      maxDate: max.toISOString().split('T')[0],
      minDate: min.toISOString().split('T')[0],
    };
  };

  const handleDobChange = (e) => {
    const selected = e.target.value;
    const { maxDate, minDate } = getDobLimits();

    if (selected > maxDate) {
      setDobError('Tuổi phải từ 10 trở lên.');
      return;
    }

    if (selected < minDate) {
      setDobError('Tuổi không được lớn hơn 100.');
      return;
    }

    setDobError('');
    setUser({ ...user, dob: selected });
  };

  const handleChooseAvatar = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    // Chỉ cho chọn 1 file
    if (e.target.files.length > 1) {
      toast.error('Chỉ được chọn 1 ảnh.');
      return;
    }

    // Validate định dạng
    const validTypes = ['image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      toast.error('Ảnh phải có định dạng JPEG hoặc PNG.');
      return;
    }

    // Validate dung lượng tối đa 1MB
    if (file.size > 1024 * 1024) {
      toast.error('Dung lượng ảnh không vượt quá 1MB.');
      return;
    }

    // Preview
    const previewURL = URL.createObjectURL(file);
    setAvatar(previewURL);

    // Upload
    await handleUploadAvatar(e);
  };

  const handleUploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const imageService = new ImageService();
      const response = await imageService.uploadAvatar(formData);
      if (response.status === 'success') {
        toast.success('Cập nhật ảnh đại diện thành công.');
        setAvatar(response.data.avatarUrl);
        dispatch(userUpdated({ user: { avatar: response.data.avatarUrl } }));
      } else {
        toast.error('Lỗi khi cập nhật ảnh đại diện.');
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error('Lỗi khi cập nhật ảnh đại diện.');
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const userService = new UserService();
      const response = await userService.updateMe({
        full_name: user.full_name,
        gender: user.gender,
        dob: user.dob,
      });
      if (response.status === 'success') {
        toast.success('Cập nhật hồ sơ thành công.');
        dispatch(userUpdated({ user: response.data.user }));
      } else {
        toast.error('Lỗi khi cập nhật hồ sơ.');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Lỗi khi cập nhật hồ sơ.');
    }
  };

  const fetchUser = async () => {
    try {
      const userService = new UserService();
      const response = await userService.getMe();

      // Chuẩn hóa gender
      const normalizedGender = response.data.user.gender
        ? response.data.user.gender.toString().trim().toLowerCase()
        : 'male';

      // Nếu gender không phải male hoặc female → đặt lại male
      const finalGender = ['male', 'female'].includes(normalizedGender)
        ? normalizedGender
        : 'male';

      setUser({
        ...response.data.user,
        gender: finalGender,
      });
      console.log('user response: ', response);

      setAvatar(response.data.user.avatar || '/default-avt.jpg');

      console.log('User data:', response);
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast.error('Lỗi khi tải thông tin người dùng.');
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <div className="flex flex-row md:gap-4 px-20">
      <div className="size-fit bg-white flex flex-col justify-center py-5 md:col-span-5">
        <div className="flex flex-col items-start justify-around sm:w-lg md:w-2xl  bg-white shadow-sm rounded-xs py-3 px-8">
          <span className="text-md">Hồ Sơ Của Tôi</span>
          <span className="text-[0.65rem] text-gray-500">
            Quản lý thông tin hồ sơ để bảo mật tài khoản
          </span>

          <div className="divider" />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {/* Left form */}
            <div className="grid md:col-span-3 space-y-2">
              <div className="flex flex-row text-[0.65rem] items-center gap-5">
                <div className="text-gray-500 w-30 text-left flex-1">
                  Tên đăng nhập
                </div>
                <div className="text-gray-800 flex-2 text-left pl-2">
                  {user.username}
                </div>
              </div>

              <div className="flex flex-row text-[0.65rem] gap-5 items-center">
                <div className="text-gray-500 w-30 text-left flex-1">
                  Họ và tên
                </div>
                <input
                  type="text"
                  value={user.full_name}
                  onChange={(e) =>
                    setUser({ ...user, full_name: e.target.value })
                  }
                  className="px-3 py-1 flex-2 text-left text-[0.65rem]"
                />
              </div>

              <div className="flex flex-row text-[0.65rem] gap-5 items-center">
                <div className="text-gray-500 w-30 text-left flex-1">Email</div>
                <input
                  type="email"
                  value={user.email}
                  className="px-3 py-1 flex-2 text-left text-[0.65rem]"
                  disabled
                />
              </div>

              <div className="flex flex-row text-[0.65rem] gap-5 items-center">
                <div className="text-gray-500 w-30 text-left flex-1">
                  Số điện thoại
                </div>
                <input
                  type="text"
                  value={user.phone}
                  className="px-3 py-1 flex-2 text-left text-[0.65rem]"
                  disabled
                />
              </div>
              <div className="flex flex-row text-[0.65rem] gap-5 items-center py-1">
                <div className="text-gray-500 w-30 text-left flex-1">
                  Giới tính
                </div>
                <div className="flex flex-2 gap-2 ">
                  {['male', 'female', 'other'].map((g) => (
                    <label
                      key={g}
                      className="flex-2 flex items-center  text-gray-800 cursor-pointer gap-1"
                    >
                      <input
                        type="radio"
                        name="gender"
                        checked={user.gender === g}
                        onChange={() => setUser({ ...user, gender: g })}
                        className=""
                      />
                      <span className="capitalize text-[0.65rem]">
                        {g === 'male' ? 'Nam' : g === 'female' ? 'Nữ' : 'Khác'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-row text-[0.65rem] gap-5 items-center">
                <span className="text-gray-500 w-30 text-left flex-1">
                  Ngày sinh
                </span>

                <div className="flex flex-col flex-2">
                  <input
                    type="date"
                    value={user.dob ? user.dob.split('T')[0] : ''}
                    min={getDobLimits().minDate}
                    max={getDobLimits().maxDate}
                    onChange={handleDobChange}
                    className="px-3 py-2 text-left text-[0.65rem]"
                  />

                  {dobError && (
                    <span className="text-red-500 text-[0.6rem] mt-1">
                      {dobError}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Avatar */}
            <div className="flex flex-col items-center md:col-span-2">
              <img
                src={avatar}
                alt="avatar preview"
                className="w-26 h-26 object-cover rounded-full border p-0"
              />

              {/* input file ẩn */}
              <input
                type="file"
                accept="image/png, image/jpeg"
                className="hidden"
                id="avatarInput"
                onChange={handleChooseAvatar}
              />

              <button
                onClick={() => document.getElementById('avatarInput').click()}
                className="mt-3 border-1 font-medium text-[0.65rem] px-3 py-1 rounded-xs cursor-pointer hover:bg-gray-100"
              >
                Chọn Ảnh
              </button>

              <p className="text-gray-500 text-[0.65rem] text-left mt-2">
                Dung lượng file tối đa 1 MB <br />
                Định dạng: .JPEG, .PNG
              </p>
            </div>

            <button
              onClick={handleUpdateProfile}
              className="bg-sky-500 hover:bg-sky-600 px-3 py-1 text-white font-medium rounded-xs cursor-pointer text-[0.65rem]"
            >
              Lưu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfilePage;
