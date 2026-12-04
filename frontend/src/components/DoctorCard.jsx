import { Link } from "react-router-dom";
import { CalendarPlus, Eye, Stethoscope } from "lucide-react";
import doctorDefaultImg from "../assets/images/doctor-default.jpg";
import { formatCurrency } from "../utils/formatters";

export default function DoctorCard({ doctor }) {
  return (
    <div className="doctor-card">
      <div>
        <div className="doctor-avatar-box">
          <img
            src={doctorDefaultImg}
            alt={`Ảnh bác sĩ chuyên khoa ${doctor.specialty}`}
            className="doctor-avatar-img"
          />
        </div>

        <div style={{ padding: "12px 18px 14px", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            <span className="badge badge-primary">
              <Stethoscope size={12} /> {doctor.specialty}
            </span>
            <span className={`badge ${doctor.isActive ? "badge-success" : "badge-muted"}`}>
              {doctor.isActive ? "Đang tiếp nhận" : "Tạm nghỉ"}
            </span>
          </div>

          <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#142B50", marginBottom: 4 }}>
            {doctor.fullName}
          </h3>
          <p style={{ fontSize: "0.84rem", color: "#64748B", marginBottom: 8 }}>
            Phụ trách {doctor.specialty}
          </p>
          <div className="price-text">
            Phí khám: {formatCurrency(doctor.consultationFee)}
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
        <Link to={`/doctors/${doctor.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
          <Eye size={15} />
          <span>Chi tiết</span>
        </Link>
        <Link
          to={`/booking?doctorId=${doctor.id}`}
          className="btn btn-primary btn-sm"
          style={{ flex: 1, pointerEvents: doctor.isActive ? "auto" : "none", opacity: doctor.isActive ? 1 : 0.5 }}
        >
          <CalendarPlus size={15} />
          <span>Đặt lịch</span>
        </Link>
      </div>
    </div>
  );
}
