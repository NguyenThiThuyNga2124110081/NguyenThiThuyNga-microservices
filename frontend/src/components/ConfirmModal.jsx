import { AlertCircle } from "lucide-react";

export default function ConfirmModal({ open, title = "Xác nhận thao tác", message, confirmText = "Xác nhận", cancelText = "Hủy", danger = true, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: danger ? "#FEE2E2" : "#E8F3FF", color: danger ? "#DC2626" : "#2563EB", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AlertCircle size={22} />
          </div>
          <h3 style={{ fontSize: "1.1rem", color: "#142B50" }}>{title}</h3>
        </div>
        <p style={{ color: "#475569", fontSize: "0.92rem", marginBottom: 22 }}>{message}</p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button type="button" className="btn btn-outline" onClick={onCancel}>{cancelText}</button>
          <button type="button" className={`btn ${danger ? "btn-danger" : "btn-primary"}`} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
