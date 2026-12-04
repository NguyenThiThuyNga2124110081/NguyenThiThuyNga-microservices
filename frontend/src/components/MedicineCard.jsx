import { Pill } from "lucide-react";

export default function MedicineCard({ title, category, description, badgeText }) {
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "#E8F3FF", color: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Pill size={22} />
          </div>
          {badgeText && <span className="badge badge-primary">{badgeText}</span>}
        </div>
        <div style={{ fontSize: "0.78rem", color: "#2563EB", fontWeight: 600, marginBottom: 4 }}>{category}</div>
        <h3 style={{ fontSize: "1.02rem", color: "#142B50", marginBottom: 6 }}>{title}</h3>
        <p style={{ fontSize: "0.86rem", color: "#64748B" }}>{description}</p>
      </div>
    </div>
  );
}
