// Hệ thống Design Tokens Industrial Basalt & Signal Amber chuẩn 100% bản thiết kế
export const COLORS = {
  // Nhóm màu thương hiệu và hành động chính
  primary: '#FF6A00',
  secondary: '#FF8A1F',
  accent: '#FFB020',
  primaryHover: '#E55F00',
  primaryContainer: 'rgba(255, 106, 0, 0.12)',
  onPrimary: '#FFFFFF',
  primaryGlow: 'rgba(255, 106, 0, 0.2)',

  // Nhóm màu nền tối
  background: '#080A0C',
  backgroundElevated: '#111419',
  onBackground: '#F5F7FA',
  onBackgroundMuted: '#9299A5',

  // Nhóm màu bề mặt Surface 1 và Surface 2
  surface: '#111419',
  surfaceElevated: '#181C22',
  surfaceHighlight: '#222831',
  surfaceTinted: 'rgba(255, 106, 0, 0.06)',
  onSurface: '#F5F7FA',
  onSurfaceVariant: '#9299A5',
  onSurfaceSubtle: '#636C78',

  // Nhóm đường viền
  outline: '#282E36',
  outlineVariant: '#1D222A',
  outlineGlow: 'rgba(255, 106, 0, 0.3)',

  // Nhóm màu trạng thái kỹ thuật
  success: '#20C997',
  successContainer: 'rgba(32, 201, 151, 0.12)',
  onSuccess: '#FFFFFF',

  warning: '#FFB020',
  warningContainer: 'rgba(255, 176, 32, 0.12)',
  onWarning: '#FFFFFF',

  error: '#EF4444',
  errorContainer: 'rgba(239, 68, 68, 0.12)',
  onError: '#FFFFFF',

  info: '#3B82F6',
  infoContainer: 'rgba(59, 130, 246, 0.12)',
  onInfo: '#FFFFFF',
};

// Cấu hình bo góc chuẩn cho các thành phần giao diện
export const RADIUS = {
  sm: 6,
  DEFAULT: 10,
  md: 14,
  lg: 18,
  xl: 24,
  actionSheet: 28,
  full: 9999,
};

// Cấu hình khoảng cách chuẩn hóa
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  containerMargin: 20,
  gutter: 14,
};

// Cấu hình phông chữ theo kiểu Typography Hanken Grotesk và Geist
export const FONT_FAMILY = {
  headingExtraBold: 'HankenGrotesk_800ExtraBold',
  headingBold: 'HankenGrotesk_700Bold',
  headingRegular: 'HankenGrotesk_400Regular',
  labelMedium: 'Geist_500Medium',
  labelSemiBold: 'Geist_600SemiBold',
};

// Kích thước phông chữ chuẩn hóa cho thiết bị di động
export const FONT_SIZE = {
  displayLg: 36,
  headlineLg: 26,
  headlineLgMobile: 22,
  headlineMd: 18,
  bodyLg: 16,
  bodyMd: 14,
  labelMd: 13,
  labelSm: 11,
};

// Cấu hình đổ bóng xúc giác kiến trúc (Loại bỏ bóng neon mờ slop)
export const SHADOW = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 3,
  },
  tactile: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 2,
  },
  glowOrange: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  glowSuccess: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
};

// Cấu hình màu sắc nhãn trạng thái bưu phẩm trên nền tối chuẩn hệ thống Tủ Đồ Chung Cư
export const STATUS_COLORS = {
  'ready': { bg: 'rgba(16, 185, 129, 0.15)', text: '#34D399', dot: '#10B981', label: 'SẴN SÀNG LẤY' },
  'overdue': { bg: 'rgba(245, 158, 11, 0.15)', text: '#FBBF24', dot: '#F59E0B', label: 'QUÁ HẠN LƯU TỦ' },
  'relocated': { bg: 'rgba(168, 85, 247, 0.15)', text: '#C084FC', dot: '#A855F7', label: 'TẠI LỄ TÂN' },
  'delivered': { bg: 'rgba(59, 130, 246, 0.15)', text: '#60A5FA', dot: '#3B82F6', label: 'ĐÃ NHẬN' },
  'pending': { bg: 'rgba(148, 163, 184, 0.12)', text: '#CBD5E1', dot: '#94A3B8', label: 'CHỜ LẤY' },
  'expired': { bg: 'rgba(239, 68, 68, 0.15)', text: '#F87171', dot: '#EF4444', label: 'QUÁ HẠN' },
  'in-transit': { bg: 'rgba(255, 107, 0, 0.15)', text: '#FB923C', dot: '#FF6B00', label: 'ĐANG GIAO' },
  'maintenance': { bg: 'rgba(245, 158, 11, 0.15)', text: '#FBBF24', dot: '#F59E0B', label: 'BẢO TRÌ' },
} as const;

export type PackageStatus = keyof typeof STATUS_COLORS;
