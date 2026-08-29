/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Nhóm màu thương hiệu và hành động chính (Neon Tangerine & Orange)
        primary: {
          DEFAULT: '#FF6B00',
          hover: '#FF8533',
          container: 'rgba(255, 107, 0, 0.15)',
        },
        'on-primary': '#FFFFFF',

        // Nhóm màu nền tối chuyên sâu OLED
        background: {
          DEFAULT: '#0B0C0E',
          elevated: '#101216',
        },
        'on-background': '#FFFFFF',
        'on-background-muted': '#94A3B8',

        // Nhóm màu bề mặt Obsidian và Card đa tầng
        surface: {
          DEFAULT: '#14161B',
          elevated: '#1C1F26',
          highlight: '#252A34',
        },
        'on-surface': '#FFFFFF',
        'on-surface-variant': '#94A3B8',
        'on-surface-subtle': '#64748B',

        // Nhóm màu đường viền tinh tế
        outline: {
          DEFAULT: '#262B35',
          variant: '#1A1D24',
          glow: 'rgba(255, 107, 0, 0.4)',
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