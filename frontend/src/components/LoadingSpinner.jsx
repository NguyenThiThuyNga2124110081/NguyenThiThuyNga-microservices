import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ text = "Đang tải dữ liệu..." }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 16px", gap: 12, color: "#64748B" }}>
      <Loader2 size={32} className="spin-icon" color="#2563EB" />
      <span style={{ fontSize: "0.92rem", fontWeight: 500 }}>{text}</span>
    </div>
  );
}
