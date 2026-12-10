// Mốc thời gian và thông số của màn chờ, gom về một chỗ để chỉnh nhịp toàn bộ hoạt ảnh

// Nền và kích thước logo phải trùng backgroundColor và imageWidth của expo-splash-screen trong app.json
export const SPLASH_BACKGROUND = "#FFFFFF";
export const SPLASH_INK = "#0F172A";
export const SPLASH_TRACK = "#E2E8F0";
export const LOGO_SIZE = 200;

// Tay nắm lần lượt kéo ra rồi cùng sập về một lúc như chốt khoá đóng lại
export const HANDLE_PULL_START_MS = 250;
export const HANDLE_PULL_STAGGER_MS = 90;
export const HANDLE_PULL_MS = 220;
export const HANDLE_SNAP_AT_MS = 1000;
export const HANDLE_SNAP_MS = 110;
export const HANDLE_PULL_X = -10;

// Cả logo nén nhẹ đúng lúc chốt sập rồi nảy về, tạo cảm giác cửa tủ vừa khoá
export const PRESS_AT_MS = HANDLE_SNAP_AT_MS + HANDLE_SNAP_MS;
export const PRESS_IN_MS = 80;
export const PRESS_DEPTH = 0.05;
export const PRESS_SPRING = { damping: 20, stiffness: 260 };

// Logo thu nhỏ và nhích lên nhường chỗ cho tên thương hiệu
export const SETTLE_START_MS = 1350;
export const SETTLE_MS = 450;
export const LOGO_SETTLED_SCALE = 0.78;
export const LOGO_SETTLED_OFFSET_Y = -28;

// Từng chữ của tên thương hiệu trồi lên từ dưới mép cắt
export const WORDMARK_TEXT = "PARCELYN";
export const WORDMARK_START_MS = 1550;
export const WORDMARK_STAGGER_MS = 55;
export const WORDMARK_LETTER_MS = 320;
export const WORDMARK_OFFSET_Y = 52;
export const WORDMARK_LINE_HEIGHT = 30;

// Thanh tiến trình chạy tới gần cuối theo thời gian, chỉ chạy nốt khi ứng dụng đã sẵn sàng
export const PROGRESS_START_MS = 1800;
export const PROGRESS_MS = 600;
export const PROGRESS_HOLD_AT = 0.85;
export const PROGRESS_FINISH_MS = 200;
export const PROGRESS_OFFSET_Y = 100;
export const PROGRESS_WIDTH = 64;

// Phần giới thiệu tối thiểu và nhịp mờ dần khi rời màn
export const INTRO_TOTAL_MS = PROGRESS_START_MS + PROGRESS_MS;
export const EXIT_MS = 350;
export const LOGO_EXIT_GROW = 0.06;
