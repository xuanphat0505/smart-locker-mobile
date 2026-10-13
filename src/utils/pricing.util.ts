import { PricingSnapshot, PricingTier } from "@/types";
import { formatCurrency } from "@/utils/format";

// Định dạng số tiền kiểu Việt Nam với dấu chấm phân cách hàng nghìn và hậu tố đ
export const formatDong = (amount: number): string =>
  `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}đ`;

// Tìm chặng phí theo khóa, luôn có giá trị vì bảng phí gồm đủ 4 chặng
export const findTier = (
  tiers: PricingTier[],
  key: PricingTier["tier"],
): PricingTier => tiers.find((t) => t.tier === key) ?? tiers[0];

// Lấy mức phí của một chặng theo loại tài khoản (gói tháng hoặc khách lẻ)
export const getTierFee = (tier: PricingTier, isVip: boolean): number =>
  isVip ? tier.subscriberFee : tier.retailFee;

export interface PricingTierCard {
  range: string;
  title: string;
  feeResident: string;
  feeNormal: string;
  badge: string;
  badgeColor: string;
}

// Dựng danh sách thẻ biểu phí 4 chặng hiển thị trong hộp thoại Storage Pricing
export const buildPricingTierCards = ({
  tiers,
}: PricingSnapshot): PricingTierCard[] => {
  const free = findTier(tiers, "FREE");
  const tier1 = findTier(tiers, "TIER_1");
  const tier2 = findTier(tiers, "TIER_2");
  const retrieval = findTier(tiers, "RETRIEVAL");

  return [
    {
      range: `First ${free.toHours} hours`,
      title: "Standard pickup window",
      feeResident:
        free.subscriberFee === 0
          ? "Free (Citibox Pass)"
          : formatCurrency(free.subscriberFee),
      feeNormal: `${formatCurrency(free.retailFee)} / pickup`,
      badge: "Popular",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      range: `${tier1.fromHours} - ${tier1.toHours} hours`,
      title: "Tier 1: Overnight overdue",
      feeResident: formatCurrency(tier1.subscriberFee),
      feeNormal: formatCurrency(tier1.retailFee),
      badge: "Overdue",
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      range: `${tier2.fromHours} - ${tier2.toHours} hours`,
      title: "Tier 2: 2nd day overdue",
      feeResident: formatCurrency(tier2.subscriberFee),
      feeNormal: formatCurrency(tier2.retailFee),
      badge: "Notice",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      range: `After ${retrieval.fromHours} hours`,
      title: "Transferred to warehouse",
      feeResident: `Capped at ${formatCurrency(retrieval.subscriberFee)}`,
      feeNormal: `Capped at ${formatCurrency(retrieval.retailFee)}`,
      badge: "Warning",
      badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
    },
  ];
};

export interface ComparisonItem {
  feature: string;
  standard: string;
  pass: string;
  passHighlight?: boolean;
}

// Dựng bảng so sánh quyền lợi giữa tài khoản thường và Citibox Pass từ biểu phí của tòa nhà
export const buildComparisonItems = ({
  policy,
  tiers,
}: PricingSnapshot): ComparisonItem[] => {
  const free = findTier(tiers, "FREE");
  const retrieval = findTier(tiers, "RETRIEVAL");
  const breakEven =
    policy.perUseFee > 0
      ? `From ${Math.ceil(policy.monthlySubscriptionFee / policy.perUseFee)} parcels / mo`
      : "—";

  return [
    {
      feature: `Storage fee (First ${policy.t1Hours}h)`,
      standard: `${formatCurrency(free.retailFee)} / parcel`,
      pass:
        free.subscriberFee === 0
          ? "100% Free"
          : formatCurrency(free.subscriberFee),
    },
    {
      feature: "Parcel pickup quota",
      standard: "Pay per parcel",
      pass: "Unlimited",
      passHighlight: true,
    },
    {
      feature: `Pickup flow (First ${policy.t1Hours}h)`,
      standard: `Scan QR (${formatCurrency(policy.perUseFee)})`,
      pass: "Enter OTP to open",
    },
    {
      feature: "Max overdue fee cap",
      standard: formatCurrency(retrieval.retailFee),
      pass: formatCurrency(retrieval.subscriberFee),
    },
    {
      feature: "Cost break-even point",
      standard: "—",
      pass: breakEven,
    },
  ];
};
