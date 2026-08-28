/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Nhóm màu thương hiệu và hành động chính (Terracotta Crimson)
        primary: {
          DEFAULT: '#b41f00',
          container: '#da3717',
          fixed: '#ffdad3',
          'on-fixed': '#3e0500',
        },
        'on-primary': '#ffffff',

        // Nhóm màu nền và bề mặt Slate tinh tế
        background: '#f8fafc',
        'on-background': '#0f172a',
        surface: {
          DEFAULT: '#ffffff',
          dim: '#f1f5f9',
          bright: '#ffffff',
          'container-lowest': '#ffffff',
          'container-low': '#f8fafc',
          container: '#f1f5f9',
          'container-high': '#e2e8f0',
          'container-highest': '#cbd5e1',
        },
        'on-surface': '#0f172a',
        'on-surface-variant': '#64748b',

        // Nhóm màu đường viền Slate
        outline: {
          DEFAULT: '#94a3b8',
          variant: '#e2e8f0',
        },

        // Nhóm màu trạng thái ngữ cảnh chuẩn hóa
        error: {
          DEFAULT: '#dc2626',
          container: '#fef2f2',
        },
        'on-error': '#ffffff',
        success: {
          DEFAULT: '#16a34a',
          container: '#f0fdf4',
        },
        warning: {
          DEFAULT: '#d97706',
          container: '#fffbeb',
        },
      },
      borderRadius: {
        sm: '4px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
        'action-sheet': '28px',
        full: '9999px',
      },
      fontFamily: {
        hanken: ['HankenGrotesk_400Regular'],
        'hanken-bold': ['HankenGrotesk_700Bold'],
        'hanken-extrabold': ['HankenGrotesk_800ExtraBold'],
        geist: ['Geist_500Medium'],
        'geist-semibold': ['Geist_600SemiBold'],
      },
    },
  },
  plugins: [],
};