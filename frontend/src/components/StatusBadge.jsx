const STATUS_MAP = {
  PENDING: { label: "Chờ xác nhận", className: "badge-warning" },
  CONFIRMED: { label: "Đã xác nhận", className: "badge-primary" },
  COMPLETED: { label: "Hoàn thành", className: "badge-success" },
  CANCELLED: { label: "Đã hủy", className: "badge-danger" },
  AVAILABLE: { label: "Còn lịch", className: "badge-success" },
  FULL: { label: "Đã đầy", className: "badge-warning" }
};

export default function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || { label: status || "Không rõ", className: "badge-muted" };
  return <span className={`badge ${info.className}`}>{info.label}</span>;
}
