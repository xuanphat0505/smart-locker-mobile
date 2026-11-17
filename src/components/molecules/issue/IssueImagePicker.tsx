import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AvatarPreviewModal } from "@/components/molecules/profile/AvatarPreviewModal";
import { COLORS } from "@/constants/theme";
import { ISSUE_MAX_IMAGES } from "@/constants/issue";
import type { IssuePickedImage } from "@/types/issue.interface";

interface IssueImagePickerProps {
  images: IssuePickedImage[];
  canAddMore: boolean;
  onPickFromLibrary: () => void;
  onTakePhoto: () => void;
  onRemove: (uri: string) => void;
}

// Kích thước ô ảnh và ô thêm ảnh đặt bằng style để không phụ thuộc việc Tailwind biên dịch lại class mới
const THUMB_SIZE = { width: 80, height: 80 } as const;

// Nút thêm ảnh dạng ô vuông gồm biểu tượng và nhãn
const AddImageTile: React.FC<{
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
}> = ({ icon, label, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    className="p-2 border border-dashed border-slate-300 bg-white items-center justify-center"
    style={THUMB_SIZE}
  >
    <Ionicons name={icon} size={20} color={COLORS.primary} />
    <Text className="text-[10px] font-hanken-bold text-slate-500 mt-1">
      {label}
    </Text>
  </TouchableOpacity>
);

// Khu vực xem trước, xóa và thêm tối đa 3 ảnh đính kèm phiếu báo lỗi, chạm vào ảnh để xem toàn màn hình
export const IssueImagePicker: React.FC<IssueImagePickerProps> = ({
  images,
  canAddMore,
  onPickFromLibrary,
  onTakePhoto,
  onRemove,
}) => {
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  return (
    <View className="mb-4">
      <Text className="text-[13px] font-geist text-on-surface-variant mb-1.5 tracking-[0.2px]">
        Photos ({images.length}/{ISSUE_MAX_IMAGES})
      </Text>
      <View className="flex-row flex-wrap gap-2.5">
        {images.map((image) => (
          <View key={image.uri} style={THUMB_SIZE}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setPreviewUri(image.uri)}
              accessibilityRole="imagebutton"
              accessibilityLabel="View photo"
            >
              <Image
                source={{ uri: image.uri }}
                className="rounded-xl bg-slate-100"
                style={THUMB_SIZE}
              />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => onRemove(image.uri)}
              hitSlop={8}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900 items-center justify-center"
            >
              <Ionicons name="close" size={14} color={COLORS.onPrimary} />
            </TouchableOpacity>
          </View>
        ))}

        {canAddMore && (
          <>
            <AddImageTile
              icon="camera-outline"
              label="Camera"
              onPress={onTakePhoto}
            />
            <AddImageTile
              icon="images-outline"
              label="Library"
              onPress={onPickFromLibrary}
            />
          </>
        )}
      </View>

      <AvatarPreviewModal
        visible={previewUri !== null}
        imageUrl={previewUri ?? undefined}
        onClose={() => setPreviewUri(null)}
      />
    </View>
  );
};
