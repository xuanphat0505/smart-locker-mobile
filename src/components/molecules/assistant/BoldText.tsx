import React, { useMemo } from "react";
import { Text } from "react-native";
import { splitBoldSegments } from "@/utils/boldText";

interface BoldTextProps {
  text: string;
  className?: string;
}

// Hiển thị chữ có đoạn in đậm theo cú pháp **, các đoạn còn lại giữ kiểu của chữ cha
export const BoldText: React.FC<BoldTextProps> = React.memo(
  ({ text, className }) => {
    const segments = useMemo(() => splitBoldSegments(text), [text]);

    return (
      <Text selectable className={className}>
        {segments.map((segment, index) =>
          segment.bold ? (
            <Text key={index} className="font-hanken-bold">
              {segment.text}
            </Text>
          ) : (
            segment.text
          ),
        )}
      </Text>
    );
  },
);

BoldText.displayName = "BoldText";
