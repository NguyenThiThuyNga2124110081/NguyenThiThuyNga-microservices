import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doctorService } from "../../services/doctorService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { formatCurrency } from "../../components/ServiceCard";

export default function HomePage() {
  const [doctors, setDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [docData, srvData] = await Promise.all([
          doctorService.getAll(),
          medicalServiceApi.getAll()
        ]);
        setDoctors(docData.slice(0, 6));
        setServices(srvData.slice(0, 6));
      } catch (err) {
        setError("Không thể tải dữ liệu từ Doctor Service (cổng 8083). Vui lòng kiểm tra backend.");
      }
    }
    load();
  }, []);

  return (
    <div>
      <section className="hero">
        <div>
          <h1>Phòng khám Đa khoa MediCare</h1>
          <p>
            Đặt lịch khám trực tuyến nhanh chóng, chọn bác sĩ chuyên khoa, xem lịch trực theo thời gian thực
            và đăng ký các dịch vụ cận lâm sàng đồng bộ qua kiến trúc Microservices.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link to="/booking" className="btn" style={{ background: "#ffffff", color: "#0f766e" }}>
              Đặt lịch khám ngay &rarr;
            </Link>
            <Link to="/appointments" className="btn" style={{ background: "rgba(255,255,255,0.18)", color: "#ffffff" }}>
              Tra cứu lịch hẹn
            </Link>
          </div>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <section style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 className="section-title" style={{ marginBottom: 0 }}>Đội ngũ Bác sĩ Chuyên khoa</h2>
          <Link to="/doctors" style={{ color: "#0f766e", fontWeight: 600 }}>Xem tất cả &rarr;</Link>
        </div>
        <div className="grid-3">
          {doctors.map((doc) => (
            <div key={doc.id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span className="badge badge-primary">{doc.specialty}</span>
                <span className={`badge ${doc.isActive ? "badge-success" : "badge-muted"}`}>
                  {doc.isActive ? "Đang làm việc" : "Tạm nghỉ"}
                </span>
              </div>
              <h3 style={{ fontSize: "1.08rem", marginBottom: 6 }}>{doc.fullName}</h3>
              <p style={{ fontSize: "0.88rem", color: "#64748b", marginBottom: 10 }}>
                SĐT: {doc.phoneNumber || "Đang cập nhật"} &bull; {doc.email}
              </p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="price-text">{formatCurrency(doc.consultationFee)}</span>
                <Link to={`/booking?doctorId=${doc.id}`} className="btn btn-primary btn-sm">
                  Chọn bác sĩ
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 className="section-title" style={{ marginBottom: 0 }}>Dịch vụ Khám &amp; Xét nghiệm</h2>
          <Link to="/booking" style={{ color: "#0f766e", fontWeight: 600 }}>Đặt dịch vụ &rarr;</Link>
        </div>
        <div className="grid-3">
          {services.map((srv) => (
            <div key={srv.id} className="card">
              <span className="badge badge-primary" style={{ marginBottom: 8 }}>{srv.specialty}</span>
              <h3 style={{ fontSize: "1.02rem", marginBottom: 6 }}>{srv.name}</h3>
              <p style={{ fontSize: "0.86rem", color: "#64748b", marginBottom: 10 }}>{srv.description}</p>
              <div className="price-text">{formatCurrency(srv.price)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
