// Hệ thống Design Tokens Harmonized Kinetic Flow cho ứng dụng Smart Locker

export const COLORS = {
  // Nhóm màu thương hiệu và hành động chính (Terracotta Crimson)
  primary: '#b41f00',
  primaryContainer: '#da3717',
  onPrimary: '#ffffff',
  primaryFixed: '#ffdad3',
  onPrimaryFixed: '#3e0500',

  // Nhóm màu nền và bề mặt Slate tinh tế
  background: '#f8fafc',
  onBackground: '#0f172a',
  surface: '#ffffff',
  onSurface: '#0f172a',
  onSurfaceVariant: '#64748b',

  // Nhóm màu tầng bề mặt và đường phân cách
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f8fafc',
  surfaceContainer: '#f1f5f9',
  surfaceContainerHigh: '#e2e8f0',
  surfaceContainerHighest: '#cbd5e1',

  // Nhóm màu đường viền Slate
  outline: '#94a3b8',
  outlineVariant: '#e2e8f0',

  // Nhóm màu ngữ cảnh trạng thái chuẩn hóa
  error: '#dc2626',
  errorContainer: '#fef2f2',
  onError: '#ffffff',
  success: '#16a34a',
  successContainer: '#f0fdf4',
  warning: '#d97706',
  warningContainer: '#fffbeb',
};

// Cấu hình bo góc các thành phần
export const RADIUS = {
  sm: 4,
  DEFAULT: 8,
  md: 12,
  lg: 16,
  xl: 20,
  actionSheet: 28,
  full: 9999,
};

// Cấu hình khoảng cách chuẩn
export const SPACING = {
  xs: 4,
  sm: 12,
  md: 20,
  lg: 32,
  xl: 48,
  containerMargin: 24,
  gutter: 16,
};

// Cấu hình phông chữ theo kiểu Typography Kinetic Flow
export const FONT_FAMILY = {
  headingExtraBold: 'HankenGrotesk_800ExtraBold',
  headingBold: 'HankenGrotesk_700Bold',
  headingRegular: 'HankenGrotesk_400Regular',
  labelMedium: 'Geist_500Medium',
  labelSemiBold: 'Geist_600SemiBold',
};

// Kích thước phông chữ chuẩn hóa tối ưu cho thiết bị di động
export const FONT_SIZE = {
  displayLg: 40,
  headlineLg: 26,
  headlineLgMobile: 24,
  headlineMd: 20,
  bodyLg: 16,
  bodyMd: 14,
  labelMd: 14,
  labelSm: 11,
};

// Cấu hình đổ bóng hỗ trợ đa nền tảng iOS và Android
export const SHADOW = {
  level1: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  level2: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 5,
  },
};

// Cấu hình màu sắc nhãn trạng thái bưu phẩm
export const STATUS_COLORS = {
  'in-transit': { bg: '#FFF7ED', text: '#C2410C', dot: '#F97316', label: 'ĐANG GIAO' },
  'ready': { bg: '#F0FDF4', text: '#15803D', dot: '#22C55E', label: 'SẴN SÀNG' },
  'delivered': { bg: '#EFF6FF', text: '#1D4ED8', dot: '#3B82F6', label: 'ĐÃ NHẬN' },
  'pending': { bg: '#F8FAFC', text: '#475569', dot: '#94A3B8', label: 'CHỜ LẤY' },
  'expired': { bg: '#FEF2F2', text: '#B91C1C', dot: '#EF4444', label: 'QUÁ HẠN' },
  'maintenance': { bg: '#FFFBEB', text: '#B45309', dot: '#F59E0B', label: 'BẢO TRÌ' },
} as const;

export type PackageStatus = keyof typeof STATUS_COLORS;
