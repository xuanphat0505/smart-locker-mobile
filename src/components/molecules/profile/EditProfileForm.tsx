import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeNotification, safeImpact } from "@/utils/haptics";
import { COLORS } from "@/constants/theme";
import { userApi } from "@/apis/userApi";
import { getServerMessage } from "@/apis/client";
import { useAuthStore } from "@/store/useAuthStore";
import { showSuccessToast } from "@/config/toastConfig";

interface EditProfileFormProps {
  visible: boolean;
  onClose: () => void;
  onChangePhone: () => void;
}

const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 100;

// Biểu mẫu sửa họ tên; số điện thoại chỉ hiển thị và đổi qua màn xác thực OTP riêng
export function EditProfileForm({
  visible,
  onClose,
  onChangePhone,
}: EditProfileFormProps) {
  const user = useAuthStore((state) => state.user);
  const applyProfileUpdate = useAuthStore((state) => state.applyProfileUpdate);

  const [name, setName] = useState(user.name);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Điền sẵn tên hiện tại mỗi lần hộp thoại được mở
  useEffect(() => {
    if (visible) {
      setName(user.name);
      setErrorMessage("");
    }
  }, [visible, user.name]);

  const trimmedName = name.trim();
  const canSubmit = trimmedName !== user.name && !loading;

  // Kiểm tra độ dài tên, gửi lên máy chủ rồi đồng bộ hồ sơ trong store
  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (
      trimmedName.length < NAME_MIN_LENGTH ||
      trimmedName.length > NAME_MAX_LENGTH
    ) {
      setErrorMessage(
        `Name must be ${NAME_MIN_LENGTH}-${NAME_MAX_LENGTH} characters`,
      );
      return;
    }

    try {
      setLoading(true);
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      const updatedProfile = await userApi.updateProfile({ name: trimmedName });
      applyProfileUpdate(updatedProfile);
      safeNotification(Haptics.NotificationFeedbackType.Success);
      showSuccessToast("Profile updated");
      onClose();
    } catch (error) {
      setErrorMessage(
        getServerMessage(error) || "Unable to update profile. Please try again.",
      );
      safeNotification(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Ô nhập họ tên */}
      <View className="mb-3">
        <Text className="text-[12px] font-geist-medium text-slate-700 mb-1.5">
          Full Name
        </Text>
        <View className="bg-slate-50 rounded-xl border border-slate-200 px-3.5 h-12 justify-center">
          <TextInput
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errorMessage) setErrorMessage("");
            }}
            maxLength={NAME_MAX_LENGTH}
            autoCapitalize="words"
            placeholder="Enter your full name"
            placeholderTextColor={COLORS.onSurfaceSubtle}
            className="text-[14px] font-geist text-slate-900 h-full"
          />
        </View>
      </View>

      {/* Hàng số điện thoại chỉ đọc kèm nút chuyển sang luồng đổi số bằng OTP */}
      <View className="mb-4">
        <Text className="text-[12px] font-geist-medium text-slate-700 mb-1.5">
          Phone Number
        </Text>
        <View className="flex-row items-center justify-between bg-slate-50 rounded-xl border border-slate-200 px-3.5 h-12">
          <Text className="text-[14px] font-geist text-slate-500">
            {user.phone || "Not set"}
          </Text>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onChangePhone}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text className="text-[12px] font-hanken-bold text-slate-900">
              Change
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Thông báo lỗi nếu có */}
      {!!errorMessage && (
        <View className="flex-row items-center mb-4 px-1">
          <Ionicons
            name="alert-circle-outline"
            size={15}
            color={COLORS.error}
            style={{ marginRight: 6 }}
          />
          <Text className="text-[12px] font-geist text-error flex-1">
            {errorMessage}
          </Text>
        </View>
      )}

      {/* Nút lưu thay đổi */}
      <TouchableOpacity
        activeOpacity={0.8}
        disabled={!canSubmit}
        onPress={handleSubmit}
        className={`py-3.5 rounded-xl items-center justify-center mb-2 ${
          canSubmit ? "bg-primary" : "bg-slate-100 border border-slate-200"
        }`}
      >
        {loading ? (
          <ActivityIndicator size="small" color={COLORS.onPrimary} />
        ) : (
          <Text
            className={`text-[14px] font-hanken-bold ${
              canSubmit ? "text-white" : "text-slate-400"
            }`}
          >
            Save Changes
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}
