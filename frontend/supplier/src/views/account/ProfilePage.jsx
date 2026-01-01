import React, { useState } from 'react';

import AccountDrawer from '../../components/ui/drawer/AccountDrawer';

const ProfilePage = () => {
  const [gender, setGender] = useState('female');

  return (
    <div className="flex flex-row md:gap-4 bg-gray-50">
      <AccountDrawer />
      <div className="size-fit bg-gray-50 flex flex-col justify-center py-5 md:col-span-5">
        <div className="flex flex-col items-start justify-around sm:w-lg md:w-2xl lg:w-3xl bg-white shadow-sm rounded-md py-5 px-8">
          <span className="text-lg">Hồ Sơ Của Tôi</span>
          <span className="text-sm text-gray-500">
            Quản lý thông tin hồ sơ để bảo mật tài khoản
          </span>

          <div className="divider" />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Left form */}
            <div className="grid md:col-span-3 space-y-5">
              <div className="flex flex-row flex-wrap text-sm items-center gap-5">
                <span className="text-gray-500 w-30 text-left">
                  Tên đăng nhập
                </span>
                <span className="text-gray-800">chimssi</span>
              </div>

              <div className="flex flex-row text-sm gap-5 items-center">
                <span className="text-gray-500 w-30 text-left">Tên</span>
                <input
                  type="text"
                  defaultValue="Quân Mạc Tiếu"
                  className="input w-full max-w-sm"
                />
              </div>

              <div className="flex flex-row text-sm gap-5 items-center">
                <span className="text-gray-500 w-30 text-left">Email</span>
                <input
                  type="email"
                  defaultValue="ng********@gmail.com"
                  className="input w-full max-w-sm"
                />
              </div>

              <div className="flex flex-row text-sm gap-5 items-center">
                <span className="text-gray-500 w-30 text-left">
                  Số điện thoại
                </span>
                <input
                  type="text"
                  defaultValue={'09*******8'}
                  className="input w-full max-w-sm"
                />
              </div>
              <div className="flex flex-row text-sm gap-5 items-center">
                <span className="text-gray-500 w-30 text-left">Giới tính</span>
                <div className="flex items-center gap-6 mt-1">
                  {['male', 'female', 'other'].map((g) => (
                    <label
                      key={g}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="gender"
                        checked={gender === g}
                        onChange={() => setGender(g)}
                        className="radio radio-xs radio-primary"
                      />
                      <span className="capitalize  text-xs">
                        {g === 'male' ? 'Nam' : g === 'female' ? 'Nữ' : 'Khác'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-row text-sm gap-5 items-center">
                <span className="text-gray-500 w-30 text-left">Ngày sinh</span>
                <input
                  type="date"
                  defaultValue="1998-08-15"
                  className="input w-full max-w-sm"
                />
              </div>
            </div>

            {/* Right: Avatar */}
            <div className="flex flex-col items-center">
              <img
                src="/banner-2.png"
                alt="avatar"
                className="w-26 h-26 object-cover rounded-full border mb-1"
              />
              <button className="btn btn-outline btn-sm mt-3 border-gray-300 border-1 font-medium">
                Chọn Ảnh
              </button>
              <p className="text-gray-500 text-xs text-left mt-2">
                Dung lượng file tối đa 1 MB <br />
                Định dạng: .JPEG, .PNG
              </p>
            </div>
            <button className="btn btn-primary text-white font-medium mt-4 w-32 self-end">
              Lưu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfilePage;
