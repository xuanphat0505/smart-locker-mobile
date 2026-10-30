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
