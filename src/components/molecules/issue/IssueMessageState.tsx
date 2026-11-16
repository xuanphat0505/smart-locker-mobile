import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GlowButton } from "@/components/atoms/GlowButton";

interface IssueMessageStateProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

// Khối thông báo giữa màn hình dùng cho trạng thái rỗng hoặc lỗi, có thể kèm một nút hành động
export const IssueMessageState: React.FC<IssueMessageStateProps> = ({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}) => {
  return (
    <View className="items-center justify-center py-16 px-6">
      <Ionicons name={icon} size={48} color="#CBD5E1" />
      <Text className="text-[15px] font-hanken-bold text-slate-800 mt-3 mb-1">
        {title}
      </Text>
      <Text className="text-[13px] font-hanken text-slate-500 text-center max-w-[260px] mb-5">
        {message}
      </Text>
      {actionLabel && onAction ? (
        <View className="self-stretch">
          <GlowButton title={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
};
