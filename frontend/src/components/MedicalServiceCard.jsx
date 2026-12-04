import { CalendarPlus, Clock, Eye } from "lucide-react";
import clinicLabImg from "../assets/images/clinic-lab.jpg";
import clinicUltrasoundImg from "../assets/images/clinic-ultrasound.jpg";
import { formatCurrency } from "../utils/formatters";

function pickServicePhoto(service) {
  const text = `${service.name || ""} ${service.specialty || ""}`.toLowerCase();
  if (text.includes("xét nghiệm") || text.includes("máu") || text.includes("sinh hóa") || text.includes("vi sinh")) {
    return clinicLabImg;
  }
  return clinicUltrasoundImg;
}

export default function MedicalServiceCard({ service, onViewDetail, onBook }) {
  const photo = pickServicePhoto(service);

  return (
    <div className="service-card">
      <div>
        <div style={{ position: "relative", height: 156, overflow: "hidden", background: "#E8F3FF" }}>
          <img
            src={photo}
            alt={service.name}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
        <div style={{ padding: "14px 18px 10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span className="badge badge-primary">{service.specialty}</span>
            <span className="badge badge-muted">
              <Clock size={12} /> {service.durationMinutes || 30} phút
            </span>
          </div>
          <h3 style={{ fontSize: "1.02rem", fontWeight: 700, color: "#142B50", marginBottom: 5 }}>
            {service.name}
          </h3>
          <p style={{ fontSize: "0.85rem", color: "#64748B", marginBottom: 8 }}>
            {service.description || "Dịch vụ khám và chẩn đoán y khoa tại MediCare."}
          </p>
          <div className="price-text">{formatCurrency(service.price)}</div>
        </div>
      </div>

      <div style={{ padding: "0 18px 16px", display: "flex", gap: 8 }}>
        {onViewDetail && (
          <button type="button" className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => onViewDetail(service)}>
            <Eye size={15} /> Chi tiết
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary btn-sm"
          style={{ flex: 1 }}
          disabled={!service.isActive}
          onClick={() => onBook(service)}
        >
          <CalendarPlus size={15} /> {service.isActive ? "Đặt lịch" : "Tạm ngừng"}
        </button>
      </div>
    </div>
  );
}
