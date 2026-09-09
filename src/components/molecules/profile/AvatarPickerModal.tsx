import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface AvatarPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectImage: (uri: string, mimeType?: string) => void;
  onViewAvatar?: () => void;
}

// Hộp thoại lựa chọn phương thức cập nhật ảnh đại diện từ máy ảnh hoặc thư viện ảnh
export function AvatarPickerModal({
  visible,
  onClose,
  onSelectImage,
  onViewAvatar,
}: AvatarPickerModalProps) {
  const insets = useSafeAreaInsets();

  // Mở camera để chụp ảnh đại diện mới sau khi kiểm tra quyền truy cập
  const handleTakePhoto = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Quyền truy cập Máy ảnh",
          "Vui lòng cấp quyền truy cập Máy ảnh trong phần cài đặt của thiết bị để tiếp tục chụp ảnh đại diện.",
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        onClose();
        onSelectImage(asset.uri, asset.mimeType);
      }
    } catch {
      Alert.alert("Lỗi máy ảnh", "Không thể khởi động máy ảnh trên thiết bị lúc này.");
    }
  };

  // Mở thư viện hình ảnh để người dùng chọn ảnh đại diện có sẵn
  const handlePickFromLibrary = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Quyền truy cập Thư viện ảnh",
          "Vui lòng cấp quyền truy cập Thư viện ảnh trong phần cài đặt của thiết bị để chọn ảnh tải lên.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        onClose();
        onSelectImage(asset.uri, asset.mimeType);
      }
    } catch {
      Alert.alert("Lỗi thư viện", "Không thể mở bộ sưu tập ảnh trên thiết bị lúc này.");
    }
  };

  // Xử lý chuyển tiếp sang xem ảnh đại diện phóng to
  const handleViewAvatar = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onClose();
    onViewAvatar?.();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/60 justify-end"
        onPress={onClose}
      >
        <Pressable
          className="bg-surface-elevated rounded-t-3xl border-t border-outline/40 px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 20) }}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Thanh gạt trang trí đầu bảng chọn */}
          <View className="w-12 h-1 bg-outline/60 rounded-full mx-auto mb-4" />

          <Text className="text-[17px] font-hanken-extrabold text-white text-center mb-4">
            Ảnh đại diện
          </Text>

          {/* Nút xem ảnh đại diện */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleViewAvatar}
            className="flex-row items-center py-3.5 px-4 rounded-2xl bg-surface/80 border border-outline/30 mb-2.5"
          >
            <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3.5">
              <Ionicons name="eye-outline" size={20} color="#FF6A00" />
            </View>
            <Text className="text-[15px] font-hanken-bold text-white flex-1">
              Xem ảnh đại diện
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#64748B" />
          </TouchableOpacity>

          {/* Nút chụp ảnh từ máy ảnh */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleTakePhoto}
            className="flex-row items-center py-3.5 px-4 rounded-2xl bg-surface/80 border border-outline/30 mb-2.5"
          >
            <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3.5">
              <Ionicons name="camera-outline" size={20} color="#FF6A00" />
            </View>
            <Text className="text-[15px] font-hanken-bold text-white flex-1">
              Chụp ảnh mới
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#64748B" />
          </TouchableOpacity>

          {/* Nút chọn ảnh từ thư viện */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handlePickFromLibrary}
            className="flex-row items-center py-3.5 px-4 rounded-2xl bg-surface/80 border border-outline/30 mb-2.5"
          >
            <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3.5">
              <Ionicons name="images-outline" size={20} color="#FF6A00" />
            </View>
            <Text className="text-[15px] font-hanken-bold text-white flex-1">
              Chọn từ thư viện ảnh
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#64748B" />
          </TouchableOpacity>

          {/* Nút hủy bỏ đóng bảng chọn */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onClose}
            className="py-3.5 rounded-2xl bg-surface border border-outline/40 items-center mt-1"
          >
            <Text className="text-[14px] font-hanken-bold text-on-surface-variant">
              Hủy
            </Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
