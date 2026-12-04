import { Inbox } from "lucide-react";

export default function EmptyState({ title = "Chưa có dữ liệu", description = "Không tìm thấy dữ liệu phù hợp với yêu cầu của bạn.", action }) {
  return (
    <div className="card" style={{ textAlign: "center", padding: "42px 24px" }}>
      <div style={{ display: "inline-flex", width: 56, height: 56, borderRadius: "50%", background: "#E8F3FF", color: "#2563EB", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
        <Inbox size={26} />
      </div>
      <h3 style={{ fontSize: "1.08rem", color: "#142B50", marginBottom: 6 }}>{title}</h3>
      <p style={{ color: "#64748B", fontSize: "0.9rem", maxWidth: 420, margin: "0 auto 16px" }}>{description}</p>
      {action}
    </div>
  );
}
