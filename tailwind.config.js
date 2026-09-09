/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Nhóm màu thương hiệu và hành động chính (Signal Amber · sắc nét, dứt khoát)
        primary: {
          DEFAULT: '#FF5E00',
          hover: '#E55400',
          container: 'rgba(255, 94, 0, 0.12)',
        },
        'on-primary': '#FFFFFF',

        // Nhóm màu nền tối Basalt & Obsidian tự nhiên
        background: {
          DEFAULT: '#0E1013',
          elevated: '#14171D',
        },
        'on-background': '#FFFFFF',
        'on-background-muted': '#8B949E',

        // Nhóm màu bề mặt kim loại Charcoal & Module phần cứng
        surface: {
          DEFAULT: '#181C22',
          elevated: '#20252E',
          highlight: '#282F3A',
        },
        'on-surface': '#F0F3F6',
        'on-surface-variant': '#8B949E',
        'on-surface-subtle': '#57606A',

        // Nhóm màu đường viền cơ khí Hairline sắc nét
        outline: {
          DEFAULT: '#272C36',
          variant: '#1D222A',
          glow: 'rgba(255, 94, 0, 0.3)',
        },

        // Nhóm màu trạng thái chuẩn hóa
        success: {
          DEFAULT: '#10B981',
          container: 'rgba(16, 185, 129, 0.15)',
        },
        warning: {
          DEFAULT: '#F59E0B',
          container: 'rgba(245, 158, 11, 0.15)',
        },
        error: {
          DEFAULT: '#EF4444',
          container: 'rgba(239, 68, 68, 0.15)',
        },
        danger: {
          DEFAULT: '#EF4444',
          container: 'rgba(239, 68, 68, 0.15)',
        },
        info: {
          DEFAULT: '#3B82F6',
          container: 'rgba(59, 130, 246, 0.15)',
        },
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '10px',
        md: '14px',
        lg: '18px',
        xl: '24px',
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