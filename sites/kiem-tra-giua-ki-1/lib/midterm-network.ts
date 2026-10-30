export function studentRequestError(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === 'AbortError' || error.name === 'TimeoutError') return 'Phòng thi đang phản hồi chậm. Em giữ trang và thử lại sau vài giây.';
    if (error instanceof TypeError) return 'Chưa kết nối được phòng thi. Em kiểm tra Wi-Fi hoặc dữ liệu di động, rồi thử lại. Họ tên và mã phòng vẫn được giữ.';
    return error.message;
  }
  return 'Chưa kết nối được phòng thi. Em giữ trang và thử lại.';
}
