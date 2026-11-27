import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  // Giữ 'class' để giao diện tối không tự bật theo cài đặt máy (giống trang cũ)
  darkMode: 'class',
  content: ['./index.html', './App.tsx', './content.ts', './icons.tsx', './components/**/*.tsx'],
  theme: {
    extend: {
      colors: {
        primary: '#003B5C',
        accent: '#007BFF',
        'accent-ink': '#0062CC', // chữ nhỏ màu xanh: đủ tương phản trên nền trắng
        ink: '#002140', // nền phần đầu trang, trùng màu mép ảnh banner
        signal: '#5CC8FF', // chữ/đường nhấn trên nền tối
        paper: '#F4F7FA', // nền xám rất nhạt cho các dải xen kẽ
        line: '#E2E8F0', // đường kẻ, viền thẻ
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', ...defaultTheme.fontFamily.sans],
        display: ['"Be Vietnam Pro"', '"Inter Variable"', 'Inter', ...defaultTheme.fontFamily.sans],
      },
    },
  },
  plugins: [forms],
};
