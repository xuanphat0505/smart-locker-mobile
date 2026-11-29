// Tạo bộ phân tích luồng SSE: nhận từng đoạn chữ, gọi onEvent cho mỗi sự kiện "data:" đã đủ
export const createSseParser = <T>(onEvent: (event: T) => void) => {
  // Phần chữ chưa gặp dòng trống kết thúc sự kiện, giữ lại cho lần nhận sau vì chunk mạng có thể cắt giữa sự kiện
  let buffer = "";

  // Nhận một đoạn chữ mới và phát các sự kiện hoàn chỉnh trong đó
  return (chunk: string) => {
    buffer += chunk.replace(/\r\n/g, "\n");
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";

    for (const frame of frames) {
      const data = frame
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trimStart())
        .join("\n");
      if (!data) continue;

      try {
        onEvent(JSON.parse(data) as T);
      } catch {
        // Bỏ qua khung dữ liệu hỏng để một sự kiện lỗi không làm hỏng cả luồng
      }
    }
  };
};
