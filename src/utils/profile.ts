import type { AssignedLocker, UserProfile } from "@/types/auth.interface";

// Gói Parcelyn Pass chỉ còn hiệu lực khi đang ACTIVE và chưa quá hạn
export const isPassActive = (user?: UserProfile | null): boolean =>
  user?.subscriptionStatus === "ACTIVE" &&
  Boolean(user?.subscriptionExpiresAt) &&
  new Date(user.subscriptionExpiresAt!).getTime() > Date.now();

// Nội dung hộp thoại thông tin trạm tủ được chỉ định cho căn hộ
export const getLockerInfoAlert = (
  locker: AssignedLocker | undefined,
  buildingName?: string,
): { title: string; message: string } => {
  if (!locker) {
    return {
      title: "Assigned Locker Station",
      message: buildingName
        ? `Building ${buildingName} does not have an active locker station assigned yet. Please contact Management for support.`
        : "Your account is not linked to any building yet.",
    };
  }

  return {
    title: locker.name || "Assigned Locker Station",
    message: `Station Code: ${locker.code || "N/A"}\nBuilding: ${buildingName || "N/A"}\nLocation: ${locker.locationDescription || "1st Floor Lobby"}\nStatus: ${locker.status === "ONLINE" ? "Active 24/7" : "Maintenance"}\nTotal Boxes: ${locker.totalBoxes || 11} compartments`,
  };
};
