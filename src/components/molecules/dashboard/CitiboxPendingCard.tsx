import React from "react";
import { ViewStyle } from "react-native";
import { ShipmentItem } from "@/store/useLockerStore";
import { ShipmentCard } from "../shipments/ShipmentCard";

interface CitiboxPendingCardProps {
  shipment: ShipmentItem;
  onPress: (shipment: ShipmentItem) => void;
  className?: string;
  style?: ViewStyle;
}

// Thẻ bưu phẩm phụ chờ lấy phong cách Citibox kế thừa từ component ShipmentCard đa biến thể
export const CitiboxPendingCard: React.FC<CitiboxPendingCardProps> = ({
  shipment,
  onPress,
  className = "",
  style,
}) => {
  return (
    <ShipmentCard
      item={shipment}
      onPress={onPress}
      variant="pickup"
      className={className}
      style={style}
    />
  );
};
