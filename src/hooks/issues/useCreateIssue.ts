import { useState, useCallback } from "react";
import { issueApi } from "@/apis/issueApi";
import { getErrorMessage } from "@/apis/client";
import { showErrorToast, showSuccessToast } from "@/config/toastConfig";
import {
  ISSUE_TITLE_MIN,
  ISSUE_TITLE_MAX,
  ISSUE_DESCRIPTION_MIN,
  ISSUE_DESCRIPTION_MAX,
} from "@/constants/issue";
import { useIssueImages } from "@/hooks/issues/useIssueImages";
import type { IssueCategory, IssueFormErrors } from "@/types/issue.interface";

interface UseCreateIssueOptions {
  initialCategory?: IssueCategory;
  lockerCode?: string;
}

// Kiểm tra tiêu đề và mô tả theo giới hạn độ dài của máy chủ
const validateIssueForm = (
  title: string,
  description: string,
): IssueFormErrors => {
  const errors: IssueFormErrors = {};
  if (title.length < ISSUE_TITLE_MIN || title.length > ISSUE_TITLE_MAX) {
    errors.title = `Title must be ${ISSUE_TITLE_MIN}-${ISSUE_TITLE_MAX} characters`;
  }
  if (
    description.length < ISSUE_DESCRIPTION_MIN ||
    description.length > ISSUE_DESCRIPTION_MAX
  ) {
    errors.description = `Description must be ${ISSUE_DESCRIPTION_MIN}-${ISSUE_DESCRIPTION_MAX} characters`;
  }
  return errors;
};

// Hook quản lý biểu mẫu báo lỗi: nội dung, nhóm vấn đề, ảnh đính kèm, kiểm tra hợp lệ và gửi phiếu
export const useCreateIssue = ({
  initialCategory = "LOCKER",
  lockerCode,
}: UseCreateIssueOptions = {}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IssueCategory>(initialCategory);
  const [errors, setErrors] = useState<IssueFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const imagePicker = useIssueImages();

  // Cập nhật tiêu đề và xóa thông báo lỗi cũ của trường này khi người dùng bắt đầu sửa
  const changeTitle = useCallback((value: string) => {
    setTitle(value);
    setErrors((prev) => ({ ...prev, title: undefined }));
  }, []);

  // Cập nhật mô tả và xóa thông báo lỗi cũ của trường này khi người dùng bắt đầu sửa
  const changeDescription = useCallback((value: string) => {
    setDescription(value);
    setErrors((prev) => ({ ...prev, description: undefined }));
  }, []);

  // Gửi phiếu lên máy chủ, trả về true khi tạo thành công để màn hình tự đóng
  const submit = useCallback(async (): Promise<boolean> => {
    if (isSubmitting) return false;

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const formErrors = validateIssueForm(trimmedTitle, trimmedDescription);
    setErrors(formErrors);
    if (formErrors.title || formErrors.description) return false;

    setIsSubmitting(true);
    try {
      const issue = await issueApi.createIssue({
        title: trimmedTitle,
        description: trimmedDescription,
        category,
        lockerCode,
        images: imagePicker.images,
      });
      showSuccessToast("Report sent", `Ticket ${issue.ticketCode} was created.`);
      return true;
    } catch (error) {
      showErrorToast("Could not send report", getErrorMessage(error));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isSubmitting,
    title,
    description,
    category,
    lockerCode,
    imagePicker.images,
  ]);

  return {
    title,
    setTitle: changeTitle,
    description,
    setDescription: changeDescription,
    category,
    setCategory,
    errors,
    isSubmitting,
    imagePicker,
    submit,
  };
};
