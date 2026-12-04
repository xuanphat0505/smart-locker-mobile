import React, { useState } from "react";
import { View, TouchableOpacity, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import * as Haptics from "expo-haptics";
import { safeImpact, safeNotification } from "@/utils/haptics";
import { useAuthStore } from "@/store/useAuthStore";
import { useShallow } from "zustand/react/shallow";
import { userApi } from "@/apis/userApi";
import { getErrorMessage } from "@/apis/client";
import { DEFAULT_AVATAR_URL } from "@/constants";
import { AvatarPickerModal } from "./AvatarPickerModal";
import { AvatarPreviewModal } from "./AvatarPreviewModal";
import { COLORS } from "@/constants/theme";

interface UserAvatarProps {
  size?: number;
  showEditBadge?: boolean;
}

// Component hiển thị ảnh đại diện người dùng kèm huy hiệu chỉnh sửa và hiệu ứng tải
export function UserAvatar({
  size = 80,
  showEditBadge = true,
}: UserAvatarProps) {
  const {
    user,
    updateAvatar,
  } = useAuthStore(
    useShallow((state) => ({
      user: state.user,
      updateAvatar: state.updateAvatar,
    })),
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Mở màn hình xem ảnh đại diện phóng to toàn màn hình
  const handleOpenViewer = () => {
    setTimeout(() => {
      setIsViewerVisible(true);
    }, 120);
  };

  // Đóng màn hình xem ảnh phóng to
  const handleCloseViewer = () => {
    setIsViewerVisible(false);
  };


  // Xử lý đóng mở bảng chọn phương thức ảnh đại diện
  const handleOpenModal = () => {
    if (isUploading) return;
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    setModalVisible(true);
  };

  // Đóng bảng chọn phương thức ảnh
  const handleCloseModal = () => {
    setModalVisible(false);
  };

  // Đóng gói file ảnh đã chọn và gửi request tải lên máy chủ lưu trữ
  const handleSelectImage = async (uri: string, mimeType?: string) => {
    setIsUploading(true);
    try {
      const fileName = uri.split("/").pop() || "avatar.jpg";
      const resolvedMime =
        mimeType || (fileName.endsWith(".png") ? "image/png" : "image/jpeg");

      const formData = new FormData();
      formData.append("file", {
        uri,
        name: fileName,
        type: resolvedMime,
      } as unknown as Blob);

      const response = await userApi.updateAvatar(formData);
      updateAvatar(response.avatar);

      safeNotification(Haptics.NotificationFeedbackType.Success);
      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: "Cập nhật ảnh đại diện thành công",
      });
    } catch (err) {
      safeNotification(Haptics.NotificationFeedbackType.Error);
      const errorMessage = getErrorMessage(err);
      Toast.show({
        type: "error",
        text1: "Lỗi tải ảnh",
        text2: errorMessage || "Không thể cập nhật ảnh đại diện lúc này",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const badgeSize = Math.max(Math.round(size * 0.32), 24);
  const iconSize = Math.round(badgeSize * 0.5);

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleOpenModal}
        disabled={isUploading}
        className="relative items-center justify-center"
        style={{ width: size, height: size }}
      >
        {/* Khung chứa ảnh đại diện chính */}
        <View
          className="rounded-full bg-surface-elevated border-2 border-primary/30 justify-center items-center overflow-hidden"
          style={{ width: size, height: size }}
        >
          <Image
            source={{ uri: user?.avatar || DEFAULT_AVATAR_URL }}
            style={{ width: size, height: size }}
            contentFit="cover"
            transition={200}
          />

          {/* Lớp phủ xoay chờ khi đang truyền file ảnh lên máy chủ */}
          {isUploading && (
            <View className="absolute inset-0 bg-black/60 justify-center items-center">
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          )}
        </View>

        {/* Nút biểu tượng camera chỉnh sửa ở góc dưới bên phải */}
        {showEditBadge && (
          <View
            className="absolute bottom-0 right-0 rounded-full bg-primary justify-center items-center border-2 border-white"
            style={{ width: badgeSize, height: badgeSize }}
          >
            <Ionicons name="camera" size={iconSize} color={COLORS.onPrimary} />
          </View>
        )}
      </TouchableOpacity>

      {/* Hộp thoại tùy chọn ảnh */}
      <AvatarPickerModal
        visible={modalVisible}
        onClose={handleCloseModal}
        onSelectImage={handleSelectImage}
        onViewAvatar={handleOpenViewer}
      />

      {/* Hộp thoại xem ảnh đại diện phóng to */}
      <AvatarPreviewModal
        visible={isViewerVisible}
        imageUrl={user?.avatar || DEFAULT_AVATAR_URL}
        title={user?.name ? `Ảnh đại diện - ${user.name}` : "Ảnh đại diện"}
        onClose={handleCloseViewer}
      />
    </>
  );
}
