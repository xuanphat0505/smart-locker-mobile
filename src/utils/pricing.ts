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

// Nhãn mức phí: bằng 0 thì ghi Free để dễ đọc, còn lại là số tiền
const feeLabel = (amount: number): string =>
  amount === 0 ? "Free" : formatCurrency(amount);

// Mốc giờ lưu kho miễn phí của gói tháng, không bao giờ ngắn hơn mốc của cư dân thường
export const getSubscriberFreeHours = ({
  policy,
}: Pick<PricingSnapshot, "policy">): number =>
  Math.max(policy.t1Hours, policy.subscriberFreeHours ?? policy.t1Hours);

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
      title: "Free pickup window",
      feeResident: feeLabel(free.subscriberFee),
      feeNormal:
        free.retailFee === 0 ? "Free" : `${formatCurrency(free.retailFee)} / pickup`,
      badge: "Popular",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      range: `${tier1.fromHours} - ${tier1.toHours} hours`,
      title: "Tier 1: Overnight overdue",
      feeResident: feeLabel(tier1.subscriberFee),
      feeNormal: feeLabel(tier1.retailFee),
      badge: "Overdue",
      badgeColor: "bg-slate-100 text-slate-700 border-slate-300",
    },
    {
      range: `${tier2.fromHours} - ${tier2.toHours} hours`,
      title: "Tier 2: 2nd day overdue",
      feeResident: feeLabel(tier2.subscriberFee),
      feeNormal: feeLabel(tier2.retailFee),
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

// Dựng bảng so sánh quyền lợi giữa tài khoản thường và Parcelyn Pass từ biểu phí của tòa nhà
export const buildComparisonItems = (pricing: PricingSnapshot): ComparisonItem[] => {
  const { policy, tiers } = pricing;
  const tier1 = findTier(tiers, "TIER_1");
  const tier2 = findTier(tiers, "TIER_2");
  const retrieval = findTier(tiers, "RETRIEVAL");

  // Số tiền gói tháng tiết kiệm được mỗi lần lấy muộn, dùng để tính điểm hòa vốn
  const savings = [
    tier1.retailFee - tier1.subscriberFee,
    tier2.retailFee - tier2.subscriberFee,
  ].filter((value) => value > 0);
  const breakEven =
    savings.length > 0 && policy.monthlySubscriptionFee > 0
      ? (() => {
          const fewest = Math.ceil(policy.monthlySubscriptionFee / Math.max(...savings));
          const most = Math.ceil(policy.monthlySubscriptionFee / Math.min(...savings));
          return fewest === most
            ? `From ${fewest} late pickups / mo`
            : `From ${fewest}-${most} late pickups / mo`;
        })()
      : "—";

  return [
    {
      feature: "Free storage window",
      standard: `First ${policy.t1Hours}h`,
      pass: `First ${getSubscriberFreeHours(pricing)}h`,
      passHighlight: true,
    },
    {
      feature: `Late fee (${tier1.fromHours}h - ${tier1.toHours}h)`,
      standard: feeLabel(tier1.retailFee),
      pass: feeLabel(tier1.subscriberFee),
    },
    {
      feature: `Late fee (${tier2.fromHours}h - ${tier2.toHours}h)`,
      standard: feeLabel(tier2.retailFee),
      pass: feeLabel(tier2.subscriberFee),
    },
    {
      feature: "Warehouse retrieval fee",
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
