import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppTextInput } from "@/components/atoms/AppTextInput";
import { GlowButton } from "@/components/atoms/GlowButton";
import {
  IssueCategoryChips,
  IssueImagePicker,
} from "@/components/molecules/issue";
import { useCreateIssue } from "@/hooks/issues/useCreateIssue";
import {
  ISSUE_CATEGORIES,
  ISSUE_TITLE_MAX,
  ISSUE_DESCRIPTION_MAX,
} from "@/constants/issue";
import type { IssueCategory } from "@/types/issue.interface";
import { COLORS } from "@/constants/theme";

// Chỉ chấp nhận nhóm vấn đề hợp lệ từ tham số điều hướng, ngược lại dùng mặc định
const parseCategory = (value?: string): IssueCategory | undefined =>
  ISSUE_CATEGORIES.find((item) => item.id === value)?.id;

// Màn hình cư dân gửi phiếu báo lỗi kèm ảnh về trạm tủ, mã OTP, bưu kiện hoặc ứng dụng
export default function NewIssueScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    category?: string;
    lockerCode?: string;
  }>();

  const form = useCreateIssue({
    initialCategory: parseCategory(params.category),
    lockerCode: params.lockerCode || undefined,
  });

  // Gửi phiếu và quay lại màn hình trước khi tạo thành công
  const handleSubmit = async () => {
    const isCreated = await form.submit();
    if (isCreated) router.back();
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ paddingTop: insets.top + 8 }}
    >
      {/* Header thanh điều hướng đỉnh */}
      <View className="flex-row items-center px-4 mb-4">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-white items-center justify-center border border-slate-200 mr-3"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <Text className="text-[20px] font-hanken-extrabold text-slate-900">
          Report an Issue
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom + 24, 40),
        }}
      >
        <IssueCategoryChips
          value={form.category}
          onChange={form.setCategory}
        />

        <AppTextInput
          label="Title"
          placeholder="e.g. Box 4 does not open"
          value={form.title}
          onChangeText={form.setTitle}
          maxLength={ISSUE_TITLE_MAX}
          error={form.errors.title}
        />

        <AppTextInput
          label="Description"
          placeholder="Describe what happened"
          value={form.description}
          onChangeText={form.setDescription}
          maxLength={ISSUE_DESCRIPTION_MAX}
          multiline
          error={form.errors.description}
        />

        <IssueImagePicker
          images={form.imagePicker.images}
          canAddMore={form.imagePicker.canAddMore}
          onPickFromLibrary={form.imagePicker.pickFromLibrary}
          onTakePhoto={form.imagePicker.takePhoto}
          onRemove={form.imagePicker.removeImage}
        />

        <GlowButton
          title="Submit Report"
          onPress={handleSubmit}
          loading={form.isSubmitting}
          disabled={form.isSubmitting}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
