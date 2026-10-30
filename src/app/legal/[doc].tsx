import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LEGAL_DOCUMENTS, type LegalDocumentId } from "@/constants/legal";
import { COLORS } from "@/constants/theme";

// Màn hình hiển thị tĩnh Chính sách quyền riêng tư hoặc Điều khoản sử dụng theo tham số doc
export default function LegalDocumentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { doc } = useLocalSearchParams<{ doc: string }>();

  const document = LEGAL_DOCUMENTS[doc as LegalDocumentId];

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Thanh tiêu đề kèm nút quay lại */}
      <View className="flex-row items-center px-5 mb-4">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-white justify-center items-center border border-slate-200 mr-3"
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <Text className="text-[20px] font-hanken-extrabold text-slate-900">
          {document?.title ?? "Document not found"}
        </Text>
      </View>

      {document && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 32,
          }}
        >
          <Text className="text-[12px] font-geist text-slate-400 mb-3">
            Last updated: {document.updatedAt}
          </Text>
          <Text className="text-[14px] font-hanken text-slate-600 leading-5 mb-2">
            {document.intro}
          </Text>

          {document.sections.map((section) => (
            <View key={section.heading} className="mt-5">
              <Text className="text-[16px] font-hanken-extrabold text-slate-900 mb-2">
                {section.heading}
              </Text>

              {section.paragraphs?.map((paragraph) => (
                <Text
                  key={paragraph}
                  className="text-[14px] font-hanken text-slate-600 leading-5 mb-2"
                >
                  {paragraph}
                </Text>
              ))}

              {section.bullets?.map((bullet) => (
                <View key={bullet} className="flex-row mb-1.5 pr-2">
                  <Text className="text-[14px] font-hanken text-slate-400 mr-2">
                    {"•"}
                  </Text>
                  <Text className="flex-1 text-[14px] font-hanken text-slate-600 leading-5">
                    {bullet}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
