import { useCallback } from "react";
import * as Network from "expo-network";

// Kiểm tra một trạng thái mạng có đang mất kết nối hay không, giá trị chưa xác định thì coi như còn mạng để tránh nháy màn hình
const isStateOffline = (state: Network.NetworkState): boolean =>
  state.isConnected === false || state.isInternetReachable === false;

// Theo dõi mạng của thiết bị theo thời gian thực và cung cấp hàm kiểm tra lại khi người dùng bấm thử lại
export const useNetworkStatus = () => {
  const networkState = Network.useNetworkState();

  // Hỏi lại hệ thống trạng thái mạng hiện tại và trả về true nếu đã có mạng
  const recheck = useCallback(async (): Promise<boolean> => {
    const state = await Network.getNetworkStateAsync();
    return !isStateOffline(state);
  }, []);

  return { isOffline: isStateOffline(networkState), recheck };
};
