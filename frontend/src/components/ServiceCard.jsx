import { useState } from "react";

export function formatCurrency(amount) {
  return new Intl.NumberFormat("vi-VN").format(Number(amount || 0)) + " đ";
}

export default function ServiceCard({ service, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [symptoms, setSymptoms] = useState("");

  const handleAdd = () => {
    onAdd(service, Math.max(1, Number(quantity) || 1), symptoms);
    setQuantity(1);
    setSymptoms("");
  };

  return (
    <div className="service-card">
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 8 }}>
          <span className="badge badge-primary">{service.specialty}</span>
          <span className="badge badge-muted">{service.durationMinutes || 30} phút</span>
        </div>
        <h3 style={{ fontSize: "1.05rem", marginBottom: 6 }}>{service.name}</h3>
        <p style={{ fontSize: "0.86rem", color: "#64748b", marginBottom: 10 }}>
          {service.description || "Dịch vụ khám chuyên khoa tại phòng khám"}
        </p>
        <div className="price-text">{formatCurrency(service.price)}</div>
      </div>

      <div>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="form-control"
            style={{ width: 76 }}
            title="Số lượng"
          />
          <input
            type="text"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Triệu chứng / ghi chú..."
            className="form-control"
          />
        </div>
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: "100%" }}
          disabled={!service.isActive}
          onClick={handleAdd}
        >
          {service.isActive ? "+ Chọn dịch vụ" : "Tạm ngừng"}
        </button>
      </div>
    </div>
  );
}
