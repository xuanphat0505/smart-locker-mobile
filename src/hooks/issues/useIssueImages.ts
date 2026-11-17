import { useState, useCallback } from "react";
import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { showErrorToast } from "@/config/toastConfig";
import { ISSUE_MAX_IMAGES, ISSUE_MAX_IMAGE_BYTES } from "@/constants/issue";
import type { IssuePickedImage } from "@/types/issue.interface";

// Suy ra mime và đuôi file từ đường dẫn file thật sẽ được gửi, vì mimeType của picker có thể là HEIC dù ảnh đã được nén sang JPEG
const resolveImageType = (uri: string) => {
  const extension = uri.split("?")[0].split(".").pop()?.toLowerCase();
  if (extension === "png") return { mimeType: "image/png", extension: "png" };
  if (extension === "webp") {
    return { mimeType: "image/webp", extension: "webp" };
  }
  return { mimeType: "image/jpeg", extension: "jpg" };
};

// Hook quản lý danh sách ảnh đính kèm phiếu báo lỗi: chọn từ thư viện, chụp mới, xóa và kiểm tra dung lượng
export const useIssueImages = () => {
  const [images, setImages] = useState<IssuePickedImage[]>([]);
  const remaining = ISSUE_MAX_IMAGES - images.length;

  // Lọc các ảnh vượt dung lượng cho phép rồi thêm phần hợp lệ vào danh sách, không vượt số ảnh tối đa
  const addAssets = useCallback((assets: ImagePicker.ImagePickerAsset[]) => {
    const accepted: IssuePickedImage[] = [];
    let hasOversized = false;

    assets.forEach((asset) => {
      if (asset.fileSize && asset.fileSize > ISSUE_MAX_IMAGE_BYTES) {
        hasOversized = true;
        return;
      }
      const { mimeType, extension } = resolveImageType(asset.uri);
      accepted.push({
        uri: asset.uri,
        mimeType,
        fileName: `issue-${Date.now()}-${accepted.length}.${extension}`,
      });
    });

    if (hasOversized) {
      showErrorToast("Image too large", "Each image must be 5MB or smaller.");
    }
    // Bỏ ảnh trùng đường dẫn để danh sách không lặp khóa và nút xóa không xóa nhầm hai ảnh
    setImages((prev) => {
      const known = new Set(prev.map((image) => image.uri));
      const fresh = accepted.filter((image) => !known.has(image.uri));
      return [...prev, ...fresh].slice(0, ISSUE_MAX_IMAGES);
    });
  }, []);

  // Chọn nhiều ảnh từ thư viện sau khi kiểm tra quyền truy cập
  const pickFromLibrary = useCallback(async () => {
    if (remaining <= 0) return;
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Photo Library Access Required",
          "Please allow photo library access in your device settings to attach photos.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.8,
      });
      if (!result.canceled) addAssets(result.assets);
    } catch {
      Alert.alert(
        "Photo Library Error",
        "Unable to open photo library on this device at this time.",
      );
    }
  }, [remaining, addAssets]);

  // Chụp ảnh mới bằng camera sau khi kiểm tra quyền truy cập
  const takePhoto = useCallback(async () => {
    if (remaining <= 0) return;
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Camera Access Required",
          "Please allow camera access in your device settings to take a photo.",
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.8,
      });
      if (!result.canceled) addAssets(result.assets);
    } catch {
      Alert.alert(
        "Camera Error",
        "Unable to launch camera on this device at this time.",
      );
    }
  }, [remaining, addAssets]);

  // Xóa một ảnh khỏi danh sách theo đường dẫn
  const removeImage = useCallback((uri: string) => {
    setImages((prev) => prev.filter((image) => image.uri !== uri));
  }, []);

  return {
    images,
    canAddMore: remaining > 0,
    pickFromLibrary,
    takePhoto,
    removeImage,
  };
};
