import React, { useState } from "react";
import { ScrollView, TouchableOpacity, Image } from "react-native";
import { AvatarPreviewModal } from "@/components/molecules/profile/AvatarPreviewModal";

interface IssueAttachmentListProps {
  attachments: { url: string; publicId: string }[];
}

// Dải ảnh đính kèm cuộn ngang của phiếu, chạm vào ảnh để xem toàn màn hình và thu phóng
export const IssueAttachmentList: React.FC<IssueAttachmentListProps> = ({
  attachments,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  if (attachments.length === 0) return null;

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-3"
      >
        {attachments.map((file, index) => (
          <TouchableOpacity
            key={file.publicId || file.url}
            activeOpacity={0.85}
            onPress={() => setPreviewUrl(file.url)}
            accessibilityRole="imagebutton"
            accessibilityLabel={`View attached photo ${index + 1}`}
          >
            <Image
              source={{ uri: file.url }}
              className="w-24 h-24 rounded-xl mr-2 bg-slate-100"
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      <AvatarPreviewModal
        visible={previewUrl !== null}
        imageUrl={previewUrl ?? undefined}
        onClose={() => setPreviewUrl(null)}
      />
    </>
  );
};
