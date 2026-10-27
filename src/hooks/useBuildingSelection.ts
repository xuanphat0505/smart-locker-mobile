import { useState, useEffect, useCallback } from "react";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import { safeNotification } from "@/utils/haptics";
import { buildingApi } from "@/apis/buildingApi";
import { SelectOption } from "@/components/molecules/auth";
import { formatDistance } from "@/utils/format";

// Hook quản lý việc tải danh sách tòa nhà và định vị GPS tìm tòa nhà lân cận
export const useBuildingSelection = () => {
  const [buildingOptions, setBuildingOptions] = useState<SelectOption[]>([]);
  const [selectedBuilding, setSelectedBuilding] =
    useState<SelectOption | null>(null);
  const [isFetchingBuildings, setIsFetchingBuildings] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [isGpsDetected, setIsGpsDetected] = useState(false);
  const [locationError, setLocationError] = useState("");

  // Tải danh sách tòa nhà ban đầu từ máy chủ ngay khi mở màn hình
  useEffect(() => {
    let isMounted = true;

    const loadInitialBuildings = async () => {
      try {
        setIsFetchingBuildings(true);
        const buildings = await buildingApi.getBuildings();
        if (isMounted && Array.isArray(buildings) && buildings.length > 0) {
          const options: SelectOption[] = buildings.map((b) => ({
            id: b._id,
            name: `${b.name} (${b.code})`,
          }));
          setBuildingOptions(options);
          setSelectedBuilding(options[0]);
        }
      } catch {
        if (isMounted) {
          setLocationError(
            "Không thể tải danh sách tòa nhà từ máy chủ. Vui lòng thử lại.",
          );
        }
      } finally {
        if (isMounted) {
          setIsFetchingBuildings(false);
        }
      }
    };

    loadInitialBuildings();

    return () => {
      isMounted = false;
    };
  }, []);

  // Xử lý xin quyền GPS và quét các tòa nhà trong bán kính 15km
  const handleLocateNearby = useCallback(async () => {
    try {
      setIsLocating(true);
      setLocationError("");

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationError(
          "Vui lòng cấp quyền vị trí trong Cài đặt để tìm tòa nhà gần bạn",
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const nearbyBuildings = await buildingApi.getNearbyBuildings(
        location.coords.latitude,
        location.coords.longitude,
        15000,
      );

      if (nearbyBuildings && nearbyBuildings.length > 0) {
        const options: SelectOption[] = nearbyBuildings.map((b) => ({
          id: b._id,
          name: `${b.name} (${b.code})${formatDistance(b.distance)}`,
        }));
        setBuildingOptions(options);
        setSelectedBuilding(options[0]);
        setIsGpsDetected(true);
        safeNotification(Haptics.NotificationFeedbackType.Success);
      } else {
        setLocationError(
          "Không tìm thấy tòa nhà nào trong bán kính 15km quanh bạn",
        );
      }
    } catch {
      setLocationError(
        "Không thể xác định vị trí hiện tại, vui lòng chọn thủ công trong danh sách",
      );
    } finally {
      setIsLocating(false);
    }
  }, []);

  return {
    buildingOptions,
    selectedBuilding,
    setSelectedBuilding,
    isFetchingBuildings,
    isLocating,
    isGpsDetected,
    locationError,
    setLocationError,
    handleLocateNearby,
  };
};
