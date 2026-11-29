import React from "react";
import { View, Text } from "react-native";
import { ParcelCard } from "./ParcelCard";
import { ToolStatusLine } from "./ToolStatusLine";
import { ConfirmActionCard } from "./ConfirmActionCard";
import type { AssistantMessage } from "@/types/assistant.interface";

interface MessageItemProps {
  message: AssistantMessage;
  onResolveAction: (messageId: string, confirmed: boolean) => void;
}

// Một tin nhắn: người dùng nằm trong khối slate bên phải, trợ lý viết thẳng lên nền kèm thẻ và nguồn
export const MessageItem: React.FC<MessageItemProps> = React.memo(
  ({ message, onResolveAction }) => {
    if (message.role === "user") {
      return (
        <View className="self-end max-w-[82%] mb-4 bg-primary rounded-lg rounded-br-sm px-4 py-3">
          <Text selectable className="text-[15px] leading-[22px] font-hanken text-on-primary">
            {message.text}
          </Text>
        </View>
      );
    }

    return (
      <View className="mb-6">
        {message.tool ? <ToolStatusLine tool={message.tool} /> : null}

        {message.text ? (
          <Text selectable className="text-[15px] leading-[22px] font-hanken text-on-surface">
            {message.text}
          </Text>
        ) : null}

        {message.parcels?.length ? (
          <View className="mt-3">
            {message.parcels.map((parcel) => (
              <View key={parcel.id} className="mb-2">
                <ParcelCard parcel={parcel} />
              </View>
            ))}
          </View>
        ) : null}

        {message.action ? (
          <View className="mt-3">
            <ConfirmActionCard
              action={message.action}
              onConfirm={() => onResolveAction(message.id, true)}
              onCancel={() => onResolveAction(message.id, false)}
            />
          </View>
        ) : null}

        {message.source ? (
          <Text className="text-[13px] font-hanken text-on-surface-variant mt-3">
            From: <Text className="underline">{message.source}</Text>
          </Text>
        ) : null}
      </View>
    );
  },
);

MessageItem.displayName = "MessageItem";
