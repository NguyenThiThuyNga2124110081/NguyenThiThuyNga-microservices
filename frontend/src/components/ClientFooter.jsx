import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import MedicareLogo from "./MedicareLogo";

export default function ClientFooter() {
  return (
    <footer className="client-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ marginBottom: 14 }}>
              <MedicareLogo size={40} darkText={false} />
            </div>
            <p style={{ fontSize: "0.88rem", lineHeight: 1.65, color: "#94A3B8" }}>
              Hệ thống phòng khám đa khoa &amp; quầy thuốc trực thuộc MediCare, mang đến quy trình đặt lịch nhanh chóng và chăm sóc sức khỏe tận tâm cho mỗi gia đình.
            </p>
          </div>

          <div>
            <div className="footer-title">Liên kết nhanh</div>
            <ul className="footer-list">
              <li><Link to="/">Trang chủ</Link></li>
              <li><Link to="/specialties">Chuyên khoa</Link></li>
              <li><Link to="/doctors">Đội ngũ bác sĩ</Link></li>
              <li><Link to="/services">Dịch vụ y tế</Link></li>
              <li><Link to="/pharmacy">Quầy thuốc MediCare</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-title">Hỗ trợ khách hàng</div>
            <ul className="footer-list">
              <li><Link to="/booking">Đặt lịch khám trực tuyến</Link></li>
              <li><Link to="/appointments">Tra cứu lịch hẹn</Link></li>
              <li><Link to="/my-records">Hồ sơ khám &amp; Hóa đơn</Link></li>
              <li><Link to="/about">Giới thiệu MediCare</Link></li>
              <li><Link to="/contact">Liên hệ phòng khám</Link></li>
              <li><Link to="/admin">Cổng quản trị phòng khám</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-title">Thông tin liên hệ</div>
            <ul className="footer-list" style={{ color: "#CBD5E1" }}>
              <li style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                <MapPin size={16} color="#38BDF8" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>227 Nguyễn Văn Cừ, P.4, Q.5, TP. Hồ Chí Minh</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Phone size={16} color="#38BDF8" />
                <span>Hotline: 1900 6868</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Mail size={16} color="#38BDF8" />
                <span>contact@medicare-clinic.local</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Clock size={16} color="#38BDF8" />
                <span>Thứ 2 – Thứ 7: 07:30 – 17:30</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; 2026 MediCare – Phòng khám &amp; Quầy thuốc.</span>
          <span>Hệ thống chăm sóc sức khỏe đa chuyên khoa</span>
        </div>
      </div>
    </footer>
  );
}
