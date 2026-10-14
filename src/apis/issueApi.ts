import { apiClient } from "./client";
import { ENDPOINTS } from "./endpoints";
import type {
  CreateIssuePayload,
  CreatedIssue,
} from "@/types/issue.interface";

// Dựng multipart form gồm nội dung phiếu và các ảnh đính kèm theo trường files của máy chủ
const buildIssueFormData = (payload: CreateIssuePayload): FormData => {
  const formData = new FormData();
  formData.append("title", payload.title);
  formData.append("description", payload.description);
  formData.append("category", payload.category);
  if (payload.lockerCode) {
    formData.append("lockerCode", payload.lockerCode);
  }

  payload.images.forEach((image, index) => {
    formData.append("files", {
      uri: image.uri,
      name: image.fileName || `issue-${index + 1}.jpg`,
      type: image.mimeType,
    } as unknown as Blob);
  });

  return formData;
};

export const issueApi = {
  // Gửi phiếu báo lỗi mới kèm tối đa 3 ảnh
  createIssue: async (payload: CreateIssuePayload): Promise<CreatedIssue> => {
    const response = await apiClient.post<CreatedIssue>(
      ENDPOINTS.ISSUES.CREATE,
      buildIssueFormData(payload),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  },
};
