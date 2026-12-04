import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorState({ message = "Không thể kết nối đến hệ thống. Vui lòng thử lại sau.", onRetry }) {
  return (
    <div className="card" style={{ textAlign: "center", padding: "36px 24px", borderColor: "#FECACA", background: "#FEF2F2" }}>
      <div style={{ display: "inline-flex", width: 52, height: 52, borderRadius: "50%", background: "#FEE2E2", color: "#DC2626", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
        <AlertTriangle size={24} />
      </div>
      <h3 style={{ fontSize: "1.05rem", color: "#991B1B", marginBottom: 6 }}>Đã xảy ra sự cố kết nối</h3>
      <p style={{ color: "#B91C1C", fontSize: "0.9rem", marginBottom: onRetry ? 16 : 0 }}>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          <RefreshCw size={15} /> Thử lại
        </button>
      )}
    </div>
  );
}
