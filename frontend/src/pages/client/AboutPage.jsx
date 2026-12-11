import { Link } from "react-router-dom";
import { Building2, CalendarPlus, CheckCircle2, HeartHandshake, Pill, Stethoscope } from "lucide-react";
import clinicWaitingImg from "../../assets/images/clinic-waiting.jpg";
import clinicPharmacyImg from "../../assets/images/clinic-pharmacy.jpg";
import SectionTitle from "../../components/SectionTitle";

export default function AboutPage() {
  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      <div className="card" style={{ padding: 0, overflow: "hidden", marginBottom: 30 }}>
        <div className="grid-2" style={{ gap: 0 }}>
          <div style={{ padding: 36, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <span className="hero-badge" style={{ width: "fit-content", marginBottom: 14 }}>
              <Building2 size={15} /> Giới thiệu MediCare
            </span>
            <h1 style={{ fontSize: "1.95rem", color: "#142B50", marginBottom: 14 }}>
              Hệ thống Phòng khám Đa khoa &amp; Quầy thuốc MediCare
            </h1>
            <p style={{ color: "#475569", lineHeight: 1.7, marginBottom: 20 }}>
              MediCare được xây dựng theo mô hình kết hợp chăm sóc sức khỏe toàn diện: từ đặt lịch khám trực tuyến, thăm khám chuyên khoa, kê đơn điều trị đến cấp phát thuốc tại quầy dược lâm sàng và thanh toán minh bạch.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/booking" className="btn btn-primary"><CalendarPlus size={16} /> Đặt lịch khám</Link>
              <Link to="/doctors" className="btn btn-outline">Đội ngũ bác sĩ</Link>
            </div>
          </div>
          <div style={{ minHeight: 320 }}>
            <img src={clinicWaitingImg} alt="Không gian phòng khám MediCare" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
        </div>
      </div>

      <SectionTitle
        eyebrow="Giá trị cốt lõi"
        title="Quy trình y tế khép kín – Tận tâm vì người bệnh"
        subtitle="Mỗi giai đoạn thăm khám đều được kết nối đồng bộ giúp giảm thời gian chờ đợi và đảm bảo độ chính xác chuyên môn."
      />

      <div className="grid-3" style={{ marginBottom: 30 }}>
        <div className="card">
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "#E8F3FF", color: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
            <Stethoscope size={22} />
          </div>
          <h3 style={{ color: "#142B50", marginBottom: 8 }}>Khám bệnh đa chuyên khoa</h3>
          <p style={{ color: "#475569", fontSize: "0.9rem" }}>
            Đầy đủ các chuyên khoa Tim mạch, Tiêu hóa, Da liễu, Tai Mũi Họng, Sản phụ khoa, Nội tiết và Nhi khoa với lịch làm việc minh bạch.
          </p>
        </div>

        <div className="card">
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "#DCFCE7", color: "#16A34A", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
            <Pill size={22} />
          </div>
          <h3 style={{ color: "#142B50", marginBottom: 8 }}>Quầy thuốc chuẩn hóa</h3>
          <p style={{ color: "#475569", fontSize: "0.9rem" }}>
            Thuốc được quản lý theo từng lô nhập, kiểm soát hạn sử dụng theo nguyên tắc ưu tiên xuất cận hạn trước (FEFO) và tư vấn bởi dược sĩ.
          </p>
        </div>

        <div className="card">
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "#EFF6FF", color: "#0EA5E9", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
            <HeartHandshake size={22} />
          </div>
          <h3 style={{ color: "#142B50", marginBottom: 8 }}>Minh bạch chi phí &amp; BHYT</h3>
          <p style={{ color: "#475569", fontSize: "0.9rem" }}>
            Bảng giá dịch vụ, chi phí thuốc và mức khấu trừ Bảo hiểm Y tế được tính toán rõ ràng trước khi thanh toán.
          </p>
        </div>
      </div>

      <div className="card" style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 24, alignItems: "center" }}>
        <img src={clinicPharmacyImg} alt="Quầy thuốc MediCare" style={{ width: "100%", borderRadius: 12, objectFit: "cover", height: 240 }} />
        <div>
          <h3 style={{ color: "#142B50", marginBottom: 10 }}>Cam kết phục vụ tại MediCare</h3>
          <div style={{ display: "grid", gap: 8, color: "#334155", fontSize: "0.92rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><CheckCircle2 size={16} color="#16A34A" /> Tiếp nhận lịch hẹn nhanh theo đúng khung giờ đã chọn</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><CheckCircle2 size={16} color="#16A34A" /> Hồ sơ khám bệnh &amp; đơn thuốc lưu trữ khoa học</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><CheckCircle2 size={16} color="#16A34A" /> Dược sĩ tư vấn sử dụng thuốc an toàn sau mỗi lượt khám</div>
          </div>
        </div>
      </div>
    </div>
  );
}
