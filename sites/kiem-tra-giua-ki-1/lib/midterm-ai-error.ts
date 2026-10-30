export class AIServiceError extends Error {}

// Never echo provider bodies: errors can include credentials or submitted text.
export async function requestAI(url: string, options: RequestInit): Promise<Response> {
  let response: Response;
  try { response = await fetch(url, options); }
  catch (e) {
    const timeout = e instanceof Error && ['AbortError', 'TimeoutError'].includes(e.name);
    throw new AIServiceError(timeout ? 'Dịch vụ AI chưa phản hồi sau 60 giây. Thầy thử lại.' : 'Không kết nối được dịch vụ AI. Thầy thử lại sau.');
  }
  if (response.ok) return response;
  let invalidKey = false, serviceDisabled = false;
  let locationBlocked = false, freeTierBlocked = false, preconditionFailed = false;
  try {
    const body = await response.json() as { error?: { status?: string; message?: string; details?: { reason?: string }[] } };
    const message = body.error?.message ?? '';
    const text = JSON.stringify(body);
    locationBlocked = /location.*not supported|unsupported.*location/i.test(message);
    freeTierBlocked = /free tier.*not available|billing.*enable/i.test(message);
    preconditionFailed = body.error?.status === 'FAILED_PRECONDITION';
    serviceDisabled = /SERVICE_DISABLED|has not been used in project|not enabled/i.test(text);
    invalidKey = /API key not valid|API_KEY_INVALID|invalid_api_key|ACCESS_TOKEN_TYPE_UNSUPPORTED/i.test(text)
      || !!body.error?.details?.some(d => d.reason === 'API_KEY_INVALID' || d.reason === 'ACCESS_TOKEN_TYPE_UNSUPPORTED');
  } catch { /* Non-JSON errors use the same safe messages. */ }
  const status = response.status;
  if (serviceDisabled) throw new AIServiceError('Dự án Google chưa kích hoạt Generative Language API cho khóa này. Thầy tạo khóa mới trực tiếp tại Google AI Studio.');
  if (locationBlocked) throw new AIServiceError('Google từ chối vị trí mạng của máy chủ website (HTTP 400). Khóa có thể vẫn dùng được trên máy cá nhân; đây là giới hạn vị trí từ Google, không phải lỗi lưu bài.');
  if (freeTierBlocked) throw new AIServiceError('Google chưa cho phép dùng hạn mức miễn phí với dự án/vị trí này (HTTP 400). Kiểm tra điều kiện sử dụng và thanh toán tại Google AI Studio.');
  if (preconditionFailed) throw new AIServiceError('Dự án Google chưa đáp ứng điều kiện gọi API (HTTP 400 / FAILED_PRECONDITION). Kiểm tra khu vực hỗ trợ và trạng thái dự án tại Google AI Studio.');
  if (invalidKey || status === 401) throw new AIServiceError('Khóa API không hợp lệ hoặc đã bị thu hồi. Thầy tạo khóa mới rồi kiểm tra lại.');
  if (status === 403) throw new AIServiceError('Khóa API chưa có quyền dùng dịch vụ hoặc bị giới hạn dự án/khu vực (HTTP 403). Kiểm tra quyền khóa tại nhà cung cấp.');
  if (status === 404) throw new AIServiceError('Model AI không tồn tại hoặc tài khoản chưa có quyền truy cập (HTTP 404). Thầy chọn model khác rồi kiểm tra lại.');
  if (status === 429) throw new AIServiceError('Dịch vụ AI đã hết hạn mức hoặc đang giới hạn lượt gọi (HTTP 429). Kiểm tra hạn mức/thanh toán hoặc đợi rồi thử lại.');
  if (status === 400) throw new AIServiceError('Dịch vụ AI từ chối cấu hình model hoặc định dạng yêu cầu (HTTP 400). Thầy kiểm tra model và quyền sử dụng.');
  throw new AIServiceError(`Dịch vụ AI đang gặp lỗi (HTTP ${status}). Bài làm và điểm cũ được giữ nguyên; thầy thử lại sau.`);
}
