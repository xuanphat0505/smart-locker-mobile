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

// Lỗi kiểm tra hợp lệ của biểu mẫu báo lỗi
export interface IssueFormErrors {
  title?: string;
  description?: string;
}
