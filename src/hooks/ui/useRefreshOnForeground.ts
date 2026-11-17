import { useRef, useEffect } from "react";
import { AppState } from "react-native";

// Gọi lại callback mỗi khi ứng dụng quay về foreground (ví dụ sau khi thanh toán ở ngân hàng hoặc trình duyệt)
export function useRefreshOnForeground(onForeground: () => void) {
  // Giữ callback mới nhất để không phải đăng ký lại listener mỗi lần render
  const callbackRef = useRef(onForeground);
  callbackRef.current = onForeground;

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        callbackRef.current();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);
}
