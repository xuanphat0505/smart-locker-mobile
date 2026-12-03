// Độ dài tối đa một câu hỏi, khớp giới hạn của máy chủ trong kế hoạch
export const ASSISTANT_MESSAGE_MAX = 1000;

// Số ký tự bắt đầu hiện bộ đếm để người dùng biết sắp chạm giới hạn
export const ASSISTANT_COUNTER_THRESHOLD = 800;

// Nhãn hiển thị cho từng công cụ của trợ lý khi đang chạy và khi đã xong
export const ASSISTANT_TOOL_LABELS: Record<
  string,
  { running: string; done: string }
> = {
  getMyPackages: {
    running: "Checking your parcels",
    done: "Checked your parcels",
  },
  getPackageDetail: {
    running: "Looking up the parcel",
    done: "Looked up the parcel",
  },
  getMyIssues: {
    running: "Checking your reports",
    done: "Checked your reports",
  },
  getIssueDetail: {
    running: "Looking up the report",
    done: "Looked up the report",
  },
  getStoragePricing: {
    running: "Checking storage fees",
    done: "Checked storage fees",
  },
  getPackageFee: {
    running: "Calculating the parcel fee",
    done: "Calculated the parcel fee",
  },
  getMyAccount: {
    running: "Checking your account",
    done: "Checked your account",
  },
  createIssue: {
    running: "Preparing your report",
    done: "Prepared your report",
  },
};

// Nhãn dự phòng cho công cụ chưa có trong bảng trên
export const ASSISTANT_TOOL_FALLBACK_LABEL = {
  running: "Working on it",
  done: "Done",
};

// Chu kỳ gom chữ nhận được trước khi cập nhật giao diện, tránh vẽ lại danh sách cho từng token
export const ASSISTANT_TEXT_FLUSH_MS = 50;

// Số hội thoại cũ tải mỗi trang ở màn hình lịch sử
export const ASSISTANT_HISTORY_PAGE_SIZE = 20;

// Các câu gợi ý ở màn hình trống, mỗi câu tương ứng một công cụ có thật của trợ lý
export const ASSISTANT_SUGGESTED_PROMPTS = [
  "Where is my parcel?",
  "How do I pick up a parcel?",
  "Report a locker problem",
] as const;
