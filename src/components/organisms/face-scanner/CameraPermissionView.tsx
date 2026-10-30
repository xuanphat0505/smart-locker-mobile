import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Linking } from "react-native";
import { PermissionResponse } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { safeImpact } from "@/utils/haptics";
import { COLORS } from "@/constants/theme";

interface CameraPermissionViewProps {
  permission: PermissionResponse | null;
  mode: "register" | "security";
  onRequestPermission: () => Promise<PermissionResponse>;
  onCancel: () => void;
  onSkip?: () => void;
}

// Giao diện xử lý yêu cầu cấp quyền camera hoặc hiển thị trạng thái chờ thiết bị
export const CameraPermissionView: React.FC<CameraPermissionViewProps> = ({
  permission,
  mode,
  onRequestPermission,
  onCancel,
  onSkip,
}) => {
  // Mở màn hình cài đặt của thiết bị khi người dùng chặn quyền camera
  const handleOpenAppSettings = () => {
    safeImpact(Haptics.ImpactFeedbackStyle.Light);
    Linking.openSettings().catch(() => {});
  };

  if (!permission) {
    return (
      <View className="flex-1 bg-slate-950 items-center justify-center p-6">
        <ActivityIndicator size="large" color={COLORS.onPrimary} />
        <Text className="text-white text-sm font-geist mt-3">
          Preparing camera...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-950 items-center justify-center p-6">
      <View className="w-16 h-16 rounded-full bg-slate-800 items-center justify-center mb-4">
        <Ionicons name="camera-reverse-outline" size={32} color={COLORS.onSurfaceSubtle} />
      </View>
      <Text className="text-white text-lg font-hanken-bold text-center mb-2">
        Camera Permission Required
      </Text>
      <Text className="text-slate-400 text-xs font-geist text-center mb-6 px-4">
        The app needs front camera access to capture your face for locker
        unlocking.
      </Text>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={
          permission.canAskAgain ? onRequestPermission : handleOpenAppSettings
        }
        className="w-full bg-white py-3.5 rounded-xl items-center justify-center mb-3"
      >
        <Text className="text-slate-900 font-hanken-bold text-sm">
          {permission.canAskAgain
            ? "GRANT CAMERA PERMISSION"
            : "OPEN DEVICE SETTINGS"}
        </Text>
      </TouchableOpacity>

      {mode === "register" && onSkip && (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onSkip}
          className="py-2.5 items-center justify-center"
        >
          <Text className="text-slate-400 font-geist text-xs underline">
            Skip this step, I'll set it up later
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onCancel}
        className="py-2.5 items-center justify-center mt-2"
      >
        <Text className="text-slate-500 font-geist text-xs">
          Go back
        </Text>
      </TouchableOpacity>
    </View>
  );
};
