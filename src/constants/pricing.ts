import { PricingSnapshot } from "@/types";

// Biểu phí mặc định dùng khi chưa tải được từ server, khớp với mặc định của tòa nhà ở backend
export const DEFAULT_PRICING: PricingSnapshot = {
  policy: {
    monthlySubscriptionFee: 30000,
    perUseFee: 0,
    subscriberFreeHours: 24,
    t1Hours: 12,
    t2Hours: 24,
    t3Hours: 48,
    feeX1: 10000,
    feeX2: 15000,
    maxOverdueFeeCap: 25000,
  },
  tiers: [
    { tier: "FREE", fromHours: 0, toHours: 12, subscriberFee: 0, retailFee: 0 },
    { tier: "TIER_1", fromHours: 12, toHours: 24, subscriberFee: 0, retailFee: 10000 },
    { tier: "TIER_2", fromHours: 24, toHours: 48, subscriberFee: 10000, retailFee: 25000 },
    { tier: "RETRIEVAL", fromHours: 48, toHours: null, subscriberFee: 25000, retailFee: 25000 },
  ],
};
