import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Alert,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSwipeDownModal } from "@/hooks/useSwipeDownModal";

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
  const { translateY, backdropOpacity, handleDismiss, panHandlers } =
    useSwipeDownModal({ visible, onClose });

  // Mở camera để chụp ảnh đại diện mới sau khi kiểm tra quyền truy cập
  const handleTakePhoto = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Camera Access Required",
          "Please allow camera access in your device settings to take a new profile photo.",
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
      Alert.alert(
        "Camera Error",
        "Unable to launch camera on this device at this time.",
      );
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
          "Photo Library Access Required",
          "Please allow photo library access in your device settings to select a profile photo.",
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
      Alert.alert(
        "Photo Library Error",
        "Unable to open photo library on this device at this time.",
      );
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
      animationType="none"
      onRequestClose={handleDismiss}
    >
      <View className="flex-1 justify-end">
        {/* Lớp nền mờ đồng bộ độ mờ theo khoảng cách kéo */}
        <Animated.View
          style={{ opacity: backdropOpacity }}
          className="absolute inset-0 bg-black"
          pointerEvents="none"
        />

        {/* Vùng bấm ra ngoài để đóng hộp thoại */}
        <Pressable className="flex-1" onPress={handleDismiss} />

        {/* Khung nội dung hộp thoại hỗ trợ dịch chuyển theo cử chỉ vuốt */}
        <Animated.View
          style={[
            { transform: [{ translateY }] },
            { paddingBottom: Math.max(insets.bottom, 20) },
          ]}
          className="bg-white rounded-t-[28px] border-t border-slate-100 px-5 pt-3"
        >
          {/* Vùng thanh gạt hỗ trợ cử chỉ vuốt kéo xuống để đóng */}
          <View
            {...panHandlers}
            className="w-full py-2.5 items-center justify-center -mt-1 mb-2"
          >
            <View className="w-12 h-1 bg-slate-200 rounded-full" />
          </View>

          <Text className="text-[18px] font-hanken-extrabold text-slate-900 text-center mb-4">
            Profile Photo
          </Text>

          {/* Nút xem ảnh đại diện */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleViewAvatar}
            className="flex-row items-center py-3.5 px-4 rounded-2xl bg-slate-50 border border-slate-100 mb-2.5"
          >
            <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mr-3.5">
              <Ionicons name="eye-outline" size={20} color="#2F69FE" />
            </View>
            <Text className="text-[15px] font-hanken-bold text-slate-900 flex-1">
              View Current Avatar
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
          </TouchableOpacity>

          {/* Nút chụp ảnh từ máy ảnh */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleTakePhoto}
            className="flex-row items-center py-3.5 px-4 rounded-2xl bg-slate-50 border border-slate-100 mb-2.5"
          >
            <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mr-3.5">
              <Ionicons name="camera-outline" size={20} color="#2F69FE" />
            </View>
            <Text className="text-[15px] font-hanken-bold text-slate-900 flex-1">
              Take New Photo
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
          </TouchableOpacity>

          {/* Nút chọn ảnh từ thư viện */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handlePickFromLibrary}
            className="flex-row items-center py-3.5 px-4 rounded-2xl bg-slate-50 border border-slate-100 mb-2.5"
          >
            <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mr-3.5">
              <Ionicons name="images-outline" size={20} color="#2F69FE" />
            </View>
            <Text className="text-[15px] font-hanken-bold text-slate-900 flex-1">
              Choose from Library
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
          </TouchableOpacity>

          {/* Nút hủy bỏ đóng bảng chọn */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleDismiss}
            className="py-3.5 rounded-2xl bg-slate-100 items-center mt-1"
          >
            <Text className="text-[14px] font-hanken-bold text-slate-700">
              Cancel
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}
