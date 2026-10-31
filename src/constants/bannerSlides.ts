import { Ionicons } from "@expo/vector-icons";

type IconName = keyof typeof Ionicons.glyphMap;

export interface BannerSlideData {
  id: string;
  image: number;
  eyebrow: string;
  title: string;
  badgeIcon: IconName;
  badgeText: string;
  // Phía đặt chữ, ngược với phía có chiếc tủ trong ảnh
  textSide: "left" | "right";
}

// Danh sách slide giới thiệu: chiều rộng ảnh và vị trí tủ khác nhau nên mỗi slide tự khai báo phía đặt chữ
export const BANNER_SLIDES: BannerSlideData[] = [
  {
    id: "banner-1",
    image: require("../../../../assets/images/banner-1.png"),
    eyebrow: "Your Smart Box",
    title: "Get your parcels\nwith ease",
    badgeIcon: "lock-closed",
    badgeText: "Secure access with Smart Locker",
    textSide: "left",
  },
  {
    id: "banner-2",
    image: require("../../../../assets/images/banner-2.png"),
    eyebrow: "Scan to collect",
    title: "Open your box\nwith a QR code",
    badgeIcon: "qr-code-outline",
    badgeText: "Or enter your PIN at the locker",
    textSide: "left",
  },
  {
    id: "banner-3",
    image: require("../../../../assets/images/banner-3.png"),
    eyebrow: "Face ID",
    title: "Open it with\nyour face",
    badgeIcon: "scan-outline",
    badgeText: "Hands-free pickup at the locker",
    textSide: "right",
  },
];
