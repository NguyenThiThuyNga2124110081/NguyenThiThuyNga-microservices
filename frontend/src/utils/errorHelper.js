export function extractApiError(error, fallbackMessage = "Đã xảy ra lỗi khi xử lý yêu cầu") {
  const data = error?.response?.data;
  if (!data) {
    return { message: fallbackMessage, fieldErrors: {} };
  }
  return {
    message: data.message || fallbackMessage,
    fieldErrors: data.errors || {}
  };
}
