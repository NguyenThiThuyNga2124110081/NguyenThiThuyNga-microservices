export function formatCurrency(amount) {
  return new Intl.NumberFormat("vi-VN").format(Number(amount || 0)) + " đ";
}

export function formatDateTime(dateTimeStr) {
  if (!dateTimeStr) return "-";
  const cleaned = dateTimeStr.replace("T", " ").slice(0, 16);
  const [datePart, timePart] = cleaned.split(" ");
  if (!datePart) return cleaned;
  const [y, m, d] = datePart.split("-");
  return timePart ? `${d}/${m}/${y} ${timePart}` : `${d}/${m}/${y}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.slice(0, 10).split("-");
  return y && m && d ? `${d}/${m}/${y}` : dateStr;
}
