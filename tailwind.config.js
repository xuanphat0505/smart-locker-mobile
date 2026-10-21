/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Nhóm màu hành động chính dùng tông slate đậm, màu ngữ nghĩa chỉ dành cho trạng thái
        primary: {
          DEFAULT: '#0F172A',
          hover: '#1E293B',
          container: 'rgba(15, 23, 42, 0.06)',
        },
        'on-primary': '#FFFFFF',

        // Nhóm màu nền sáng hiện đại cao cấp
        background: {
          DEFAULT: '#F8F9FB',
          elevated: '#FFFFFF',
        },
        'on-background': '#0F172A',
        'on-background-muted': '#64748B',

        // Nhóm màu bề mặt thẻ card
        surface: {
          DEFAULT: '#FFFFFF',
          elevated: '#FFFFFF',
          highlight: '#F1F5F9',
        },
        'on-surface': '#0F172A',
        'on-surface-variant': '#64748B',
        'on-surface-subtle': '#94A3B8',

        // Nhóm màu dark card dùng cho thẻ hero đen nổi bật
        'dark-card': {
          DEFAULT: '#16181D',
          border: '#282B33',
        },
        'on-dark-card': '#FFFFFF',
        'on-dark-card-muted': '#9BA3AF',

        // Nhóm màu đường viền mềm mại
        outline: {
          DEFAULT: '#E2E8F0',
          variant: '#EDF2F7',
          glow: 'rgba(15, 23, 42, 0.15)',
        },

        // Nhóm màu trạng thái chuẩn hóa
        success: {
          DEFAULT: '#10B981',
          container: 'rgba(16, 185, 129, 0.12)',
        },
        warning: {
          DEFAULT: '#F59E0B',
          container: 'rgba(245, 158, 11, 0.12)',
        },
        error: {
          DEFAULT: '#EF4444',
          container: 'rgba(239, 68, 68, 0.12)',
        },
        danger: {
          DEFAULT: '#EF4444',
          container: 'rgba(239, 68, 68, 0.12)',
        },
        info: {
          DEFAULT: '#475569',
          container: 'rgba(71, 85, 105, 0.12)',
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