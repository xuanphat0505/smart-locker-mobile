// Định nghĩa cấu trúc thông tin ứng dụng ngân hàng và ví điện tử hỗ trợ Deeplink
export interface BankApp {
  id: string;
  name: string;
  shortName: string;
  appId: string;
  scheme: string;
  color: string;
  bgColor: string;
  isWallet?: boolean;
}

// Danh sách các ứng dụng ngân hàng và ví điện tử phổ biến tại Việt Nam
export const POPULAR_BANK_APPS: BankApp[] = [
  {
    id: "mb",
    name: "MB Bank",
    shortName: "MB",
    appId: "mb",
    scheme: "mbbank://",
    color: "#1036A6",
    bgColor: "#EBF0FF",
  },
  {
    id: "vcb",
    name: "Vietcombank",
    shortName: "VCB",
    appId: "vcb",
    scheme: "vcb://",
    color: "#005B27",
    bgColor: "#E6F4EA",
  },
  {
    id: "tcb",
    name: "Techcombank",
    shortName: "TCB",
    appId: "tcb",
    scheme: "tcb://",
    color: "#E31B23",
    bgColor: "#FDECEC",
  },
  {
    id: "icb",
    name: "VietinBank",
    shortName: "CTG",
    appId: "icb",
    scheme: "vietinbankipay://",
    color: "#004F9F",
    bgColor: "#EBF4FF",
  },
  {
    id: "bidv",
    name: "BIDV",
    shortName: "BIDV",
    appId: "bidv",
    scheme: "bidvsmartbanking://",
    color: "#1A8246",
    bgColor: "#E8F7ED",
  },
  {
    id: "acb",
    name: "ACB One",
    shortName: "ACB",
    appId: "acb",
    scheme: "acbone://",
    color: "#0A529C",
    bgColor: "#EAF3FC",
  },
  {
    id: "tpb",
    name: "TPBank",
    shortName: "TPB",
    appId: "tpb",
    scheme: "tpbank://",
    color: "#8B1E84",
    bgColor: "#F9EDF8",
  },
  {
    id: "vpb",
    name: "VPBank NEO",
    shortName: "VPB",
    appId: "vpb",
    scheme: "vpbankneo://",
    color: "#00965E",
    bgColor: "#E6F8F0",
  },
  {
    id: "momo",
    name: "Ví MoMo",
    shortName: "MoMo",
    appId: "momo",
    scheme: "momo://",
    color: "#A50064",
    bgColor: "#FCE7F3",
    isWallet: true,
  },
];

export const comparisonItems = [
  {
    feature: "Storage fee (First 12h)",
    standard: "5,000 VND / parcel",
    pass: "100% Free",
  },
  {
    feature: "Parcel pickup quota",
    standard: "Pay per parcel",
    pass: "Unlimited",
    passHighlight: true,
  },
  {
    feature: "Pickup flow (First 12h)",
    standard: "Scan QR (5,000 VND)",
    pass: "Enter OTP to open",
  },
  {
    feature: "Max overdue fee cap",
    standard: "30,000 VND",
    pass: "25,000 VND",
  },
  {
    feature: "Cost break-even point",
    standard: "—",
    pass: "From 6 parcels / mo",
  },
];

export const pricingTiers = [
  {
    range: "First 12 hours",
    title: "Standard pickup window",
    feeResident: "Free (Citibox Pass)",
    feeNormal: "5,000 VND / pickup",
    badge: "Popular",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    range: "12 - 24 hours",
    title: "Tier 1: Overnight overdue",
    feeResident: "+10,000 VND",
    feeNormal: "+10,000 VND",
    badge: "Overdue",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    range: "24 - 48 hours",
    title: "Tier 2: 2nd day overdue",
    feeResident: "+15,000 VND",
    feeNormal: "+15,000 VND",
    badge: "Notice",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    range: "After 48 hours",
    title: "Transferred to warehouse",
    feeResident: "Capped at 25,000 VND",
    feeNormal: "Capped at 30,000 VND",
    badge: "Warning",
    badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
  },
];
