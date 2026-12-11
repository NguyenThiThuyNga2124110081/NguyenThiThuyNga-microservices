const STATUS_MAP = {
  PENDING: { label: "Chờ xác nhận", className: "badge-warning" },
  CONFIRMED: { label: "Đã xác nhận", className: "badge-primary" },
  CHECKED_IN: { label: "Đã tiếp nhận", className: "badge-info" },
  IN_PROGRESS: { label: "Đang khám", className: "badge-warning" },
  COMPLETED: { label: "Hoàn thành", className: "badge-success" },
  CANCELLED: { label: "Đã hủy", className: "badge-danger" },
  AVAILABLE: { label: "Còn lịch", className: "badge-success" },
  FULL: { label: "Đã đầy", className: "badge-warning" },
  PENDING_DISPENSE: { label: "Chờ cấp thuốc", className: "badge-warning" },
  DISPENSED: { label: "Đã cấp phát", className: "badge-success" },
  UNPAID: { label: "Chưa thanh toán", className: "badge-warning" },
  PAID: { label: "Đã thanh toán", className: "badge-success" },
  SUCCESS: { label: "Thành công", className: "badge-success" },
  FAILED: { label: "Thất bại", className: "badge-danger" },
  ACTIVE: { label: "Đang hoạt động", className: "badge-success" },
  LOCKED: { label: "Đã khóa", className: "badge-danger" },
  EXPIRED: { label: "Hết hạn", className: "badge-danger" },
  DEPLETED: { label: "Hết lô", className: "badge-muted" }
};

export default function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || { label: status || "Không rõ", className: "badge-muted" };
  return <span className={`badge ${info.className}`}>{info.label}</span>;
}
