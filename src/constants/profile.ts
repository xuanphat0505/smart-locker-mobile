import type { ProfileMenuItem } from "@/components/molecules/profile";

export type ProfileMenuId =
  | "editProfile"
  | "changePassword"
  | "notifications"
  | "security"
  | "support"
  | "reports"
  | "guide";

export type LegalDocId = "privacy" | "terms";

// Hai phím tiện ích thanh toán: mỗi phím mở hộp thoại cùng tên với id
export const QUICK_ACTIONS = [
  {
    id: "history",
    icon: "receipt-outline",
    title: "Billing History",
    subtitle: "SePay receipts & statements",
  },
  {
    id: "paymentGuide",
    icon: "help-circle-outline",
    title: "Payment Guide",
    subtitle: "How to pay & what if short",
  },
] as const;

export type ProfileQuickActionId = (typeof QUICK_ACTIONS)[number]["id"];

// Các mục cài đặt chia theo nhóm, mỗi nhóm hiển thị thành một thẻ có tiêu đề riêng
export const MENU_GROUPS: readonly {
  title: string;
  items: readonly ProfileMenuItem<ProfileMenuId>[];
}[] = [
  {
    title: "Account",
    items: [
      { id: "editProfile", label: "Edit Profile", icon: "person-outline" },
      { id: "changePassword", label: "Change Password", icon: "key-outline" },
      {
        id: "notifications",
        label: "Notifications",
        icon: "notifications-outline",
      },
      {
        id: "security",
        label: "Security & 2FA",
        icon: "shield-checkmark-outline",
      },
    ],
  },
  {
    title: "Support",
    items: [
      { id: "support", label: "Contact Management", icon: "call-outline" },
      { id: "reports", label: "Reports", icon: "flag-outline" },
      { id: "guide", label: "User Guide", icon: "help-circle-outline" },
    ],
  },
];

// Tài liệu pháp lý hiển thị dạng liên kết nhỏ ở cuối trang
export const LEGAL_LINKS: readonly { id: LegalDocId; label: string }[] = [
  { id: "privacy", label: "Privacy Policy" },
  { id: "terms", label: "Terms of Use" },
];
