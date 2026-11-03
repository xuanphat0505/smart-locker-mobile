import { useState, useEffect } from "react";
import { paymentApi } from "@/apis/paymentApi";
import { useAuthStore } from "@/store/useAuthStore";
import { DEFAULT_PRICING } from "@/constants/pricing";
import { PricingSnapshot, ResidentPricingResponse } from "@/types";

// Thời gian giữ biểu phí trong bộ nhớ để nhiều màn hình dùng chung mà không gọi lại server
const PRICING_CACHE_TTL_MS = 5 * 60 * 1000;

let pricingCache: {
  buildingId: string;
  data: ResidentPricingResponse;
  fetchedAt: number;
} | null = null;
let pricingRequest: Promise<ResidentPricingResponse> | null = null;

// Đọc biểu phí còn hạn trong bộ nhớ của đúng tòa nhà đang đăng nhập
function readPricingCache(buildingId?: string) {
  if (
    pricingCache &&
    pricingCache.buildingId === buildingId &&
    Date.now() - pricingCache.fetchedAt < PRICING_CACHE_TTL_MS
  ) {
    return pricingCache.data;
  }
  return null;
}

// Tải biểu phí từ server, gộp các lần gọi đồng thời thành một request và lưu vào bộ nhớ
function loadPricing(buildingId: string) {
  if (!pricingRequest) {
    pricingRequest = paymentApi
      .getPricingPolicy()
      .then((data) => {
        pricingCache = { buildingId, data, fetchedAt: Date.now() };
        return data;
      })
      .finally(() => {
        pricingRequest = null;
      });
  }
  return pricingRequest;
}

// Biểu phí lưu kho của tòa nhà (mốc T1/T2/T3 và phí từng chặng); trả giá trị mặc định khi chưa tải được
export function usePricingPolicy(): PricingSnapshot & {
  isFallback: boolean;
  loading: boolean;
} {
  const user = useAuthStore((state) => state.user);
  const buildingId = user?.role === "RESIDENT" ? user.buildingId : undefined;

  const [data, setData] = useState<ResidentPricingResponse | null>(() =>
    readPricingCache(buildingId),
  );
  const [loading, setLoading] = useState<boolean>(
    () => Boolean(buildingId) && !readPricingCache(buildingId),
  );

  useEffect(() => {
    if (!buildingId) return;

    const cached = readPricingCache(buildingId);
    if (cached) {
      setData(cached);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    loadPricing(buildingId)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        // Lỗi mạng không chặn giao diện: dùng biểu phí mặc định, server vẫn là nơi tính phí thực tế
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [buildingId]);

  return {
    policy: data?.policy ?? DEFAULT_PRICING.policy,
    tiers: data?.tiers ?? DEFAULT_PRICING.tiers,
    isFallback: !data,
    loading,
  };
}
