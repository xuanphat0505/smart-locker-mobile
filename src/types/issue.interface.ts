// Nhóm vấn đề cư dân có thể báo cáo
export type IssueCategory = "LOCKER" | "OTP" | "PARCEL" | "APP";

// Ảnh đính kèm đã chọn từ máy ảnh hoặc thư viện
export interface IssuePickedImage {
  uri: string;
  mimeType: string;
  fileName?: string;
}

// Dữ liệu gửi lên máy chủ khi tạo phiếu báo lỗi
export interface CreateIssuePayload {
  title: string;
  description: string;
  category: IssueCategory;
  lockerCode?: string;
  images: IssuePickedImage[];
}

// Phiếu báo lỗi vừa được tạo, chỉ giữ các trường mobile cần hiển thị
export interface CreatedIssue {
  _id?: string;
  ticketCode: string;
}

// Vòng đời xử lý của một phiếu báo lỗi
export type IssueStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "ESCALATED"
  | "RESOLVED"
  | "CLOSED";

// Trạm tủ liên quan đến phiếu, máy chủ chỉ trả về mã và tên
export interface IssueLocker {
  _id: string;
  code: string;
  name?: string;
}

// Một mục trong dòng thời gian xử lý của phiếu
export interface IssueTimelineEntry {
  at: string;
  actorName: string;
  note: string;
  fromStatus?: IssueStatus;
  toStatus?: IssueStatus;
}

// Phiếu hiển thị trong danh sách "phiếu của tôi"
export interface IssueSummary {
  _id: string;
  ticketCode: string;
  title: string;
  category: IssueCategory;
  status: IssueStatus;
  lockerId?: IssueLocker;
  createdAt: string;
  updatedAt: string;
}

// Chi tiết phiếu kèm ảnh, kết quả xử lý và dòng thời gian
export interface IssueDetail extends IssueSummary {
  description: string;
  attachments: { url: string; publicId: string }[];
  resolutionNote?: string;
  timeline: IssueTimelineEntry[];
}

// Một trang phiếu do máy chủ trả về
export interface IssueListPage {
  data: IssueSummary[];
  total: number;
  page: number;
  limit: number;
}

// Lỗi kiểm tra hợp lệ của biểu mẫu báo lỗi
export interface IssueFormErrors {
  title?: string;
  description?: string;
}
