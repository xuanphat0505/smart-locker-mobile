// Hệ thống Design Tokens phong cách Citibox hiện đại với nền sáng, xanh cobalt và tương phản cao
export const COLORS = {
  // Nhóm màu thương hiệu và hành động chính (Electric Cobalt Blue như ảnh Citibox)
  primary: '#2F69FE',
  secondary: '#2563EB',
  accent: '#3B82F6',
  primaryHover: '#1D4ED8',
  primaryContainer: 'rgba(47, 105, 254, 0.10)',
  onPrimary: '#FFFFFF',
  primaryGlow: 'rgba(47, 105, 254, 0.25)',

  // Nhóm màu nền sáng hiện đại cao cấp
  background: '#F8F9FB',
  backgroundElevated: '#FFFFFF',
  onBackground: '#0F172A',
  onBackgroundMuted: '#64748B',

  // Nhóm màu bề mặt thẻ card và các lớp hiển thị
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceHighlight: '#F1F5F9',
  surfaceTinted: 'rgba(47, 105, 254, 0.05)',
  onSurface: '#0F172A',
  onSurfaceVariant: '#64748B',
  onSurfaceSubtle: '#94A3B8',

  // Thẻ tối đặc biệt dùng cho hero card khẩn cấp và nút trung tâm
  darkCard: '#16181D',
  darkCardBorder: '#282B33',
  onDarkCard: '#FFFFFF',
  onDarkCardMuted: '#9BA3AF',

  // Nhóm đường viền nhẹ nhàng
  outline: '#E2E8F0',
  outlineVariant: '#EDF2F7',
  outlineGlow: 'rgba(47, 105, 254, 0.25)',

  // Nhóm màu trạng thái thông tin
  success: '#10B981',
  successContainer: 'rgba(16, 185, 129, 0.12)',
  onSuccess: '#FFFFFF',

  warning: '#F59E0B',
  warningContainer: 'rgba(245, 158, 11, 0.12)',
  onWarning: '#FFFFFF',

  error: '#EF4444',
  errorContainer: 'rgba(239, 68, 68, 0.12)',
  onError: '#FFFFFF',

  info: '#2F69FE',
  infoContainer: 'rgba(47, 105, 254, 0.12)',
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

// Cấu hình đổ bóng xúc giác nhẹ nhàng mượt mà cho giao diện sáng
export const SHADOW = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 2,
  },
  cardHover: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  tactile: {
    shadowColor: '#2F69FE',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.20,
    shadowRadius: 12,
    elevation: 4,
  },
  darkCard: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 5,
  },
  glowOrange: {
    shadowColor: '#2F69FE',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  glowSuccess: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.20,
    shadowRadius: 10,
    elevation: 3,
  },
};

// Cấu hình màu sắc nhãn trạng thái bưu phẩm trên giao diện sáng chuẩn mẫu Citibox
export const STATUS_COLORS = {
  // Trạng thái chuẩn từ Backend NestJS
  'PENDING_DEPOSIT': { bg: '#F1F5F9', text: '#475569', dot: '#94A3B8', label: 'PENDING DEPOSIT' },
  'DEPOSIT_CANCELLED': { bg: '#FEF2F2', text: '#DC2626', dot: '#EF4444', label: 'CANCELLED' },
  'WAITING_FOR_PICKUP': { bg: '#EFF6FF', text: '#2563EB', dot: '#2F69FE', label: 'READY FOR PICKUP' },
  'PICKED_UP': { bg: '#F0FDF4', text: '#16A34A', dot: '#10B981', label: 'PICKED UP' },
  'OVERDUE': { bg: '#FEF3C7', text: '#D97706', dot: '#F59E0B', label: 'OVERDUE' },
  'RETURNED': { bg: '#F3E8FF', text: '#9333EA', dot: '#A855F7', label: 'RETURNED' },

  // Tương thích ngược với các định danh cũ
  'ready': { bg: '#EFF6FF', text: '#2563EB', dot: '#2F69FE', label: 'READY FOR PICKUP' },
  'overdue': { bg: '#FEF3C7', text: '#D97706', dot: '#F59E0B', label: 'OVERDUE' },
  'relocated': { bg: '#F3E8FF', text: '#9333EA', dot: '#A855F7', label: 'AT RECEPTION' },
  'delivered': { bg: '#F0FDF4', text: '#16A34A', dot: '#10B981', label: 'PICKED UP' },
  'pending': { bg: '#F1F5F9', text: '#475569', dot: '#94A3B8', label: 'PENDING' },
  'expired': { bg: '#FEF2F2', text: '#DC2626', dot: '#EF4444', label: 'EXPIRED' },
  'in-transit': { bg: '#EFF6FF', text: '#2563EB', dot: '#3B82F6', label: 'IN TRANSIT' },
  'maintenance': { bg: '#FFFBEB', text: '#D97706', dot: '#F59E0B', label: 'MAINTENANCE' },
} as const;

export type PackageStatus = keyof typeof STATUS_COLORS;
