import daisyui from 'daisyui';
import lineClamp from '@tailwindcss/line-clamp';

export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'], // Các file dùng Tailwind
  theme: {
    extend: {}, // Tùy chỉnh theme nếu cần
  },
  plugins: [
    lineClamp,
    daisyui, // ✅ Bật DaisyUI (hỗ trợ state variants như is-open-modal:)
  ],
  daisyui: {
    themes: ['light', 'dark'],
    styled: true,
    base: true,
    utils: true,
    logs: false,
  },
};
