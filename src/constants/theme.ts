// Hệ thống Design Tokens Dark OLED & Neon Tangerine cho ứng dụng Smart Locker

export const COLORS = {
  // Nhóm màu thương hiệu và hành động chính (Neon Tangerine & Electric Orange)
  primary: '#FF6B00',
  primaryHover: '#FF8533',
  primaryContainer: '#FF6B0020',
  onPrimary: '#FFFFFF',
  primaryGlow: 'rgba(255, 107, 0, 0.35)',

  // Nhóm màu nền tối chuyên sâu OLED
  background: '#0B0C0E',
  backgroundElevated: '#101216',
  onBackground: '#FFFFFF',
  onBackgroundMuted: '#94A3B8',

  // Nhóm màu bề mặt Obsidian và Card đa tầng
  surface: '#14161B',
  surfaceElevated: '#1C1F26',
  surfaceHighlight: '#252A34',
  onSurface: '#FFFFFF',
  onSurfaceVariant: '#94A3B8',
  onSurfaceSubtle: '#64748B',

  // Nhóm màu đường viền tinh tế
  outline: '#262B35',
  outlineVariant: '#1A1D24',
  outlineGlow: '#FF6B0055',

  // Nhóm màu ngữ cảnh trạng thái chuẩn hóa
  success: '#10B981',
  successContainer: '#10B98120',
  onSuccess: '#FFFFFF',

  warning: '#F59E0B',
  warningContainer: '#F59E0B20',
  onWarning: '#FFFFFF',

  error: '#EF4444',
  errorContainer: '#EF444420',
  onError: '#FFFFFF',

  info: '#3B82F6',
  infoContainer: '#3B82F620',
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

// Cấu hình đổ bóng và hiệu ứng ánh sáng phát sáng cho nền tối
export const SHADOW = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 4,
  },
  glowOrange: {
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  glowSuccess: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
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
