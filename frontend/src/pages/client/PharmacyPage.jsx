import { Link } from "react-router-dom";
import { CalendarPlus, Clock, FileCheck2, Pill, ShieldCheck } from "lucide-react";
import clinicPharmacyImg from "../../assets/images/clinic-pharmacy.jpg";
import MedicineCard from "../../components/MedicineCard";
import SectionTitle from "../../components/SectionTitle";

const PHARMACY_CAPABILITIES = [
  {
    category: "Cấp phát theo đơn",
    title: "Thuốc kê đơn sau thăm khám",
    description: "Đối chiếu trực tiếp đơn thuốc của bác sĩ MediCare, đảm bảo đúng hàm lượng, liều dùng và tương tác thuốc an toàn.",
    badgeText: "Theo đơn bác sĩ"
  },
  {
    category: "Tư vấn dược lâm sàng",
    title: "Dược sĩ hướng dẫn trực tiếp",
    description: "Hướng dẫn chi tiết thời điểm uống thuốc trước/sau bữa ăn, lưu ý khi dùng và bảo quản thuốc tại nhà.",
    badgeText: "Tận tâm"
  },
  {
    category: "Chăm sóc gia đình",
    title: "Vitamin, khoáng chất & vật tư y tế",
    description: "Danh mục hỗ trợ phục hồi sức khỏe và chăm sóc gia đình với nguồn gốc rõ ràng theo nhu cầu điều trị.",
    badgeText: "Chính hãng"
  }
];

export default function PharmacyPage() {
  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div className="card" style={{ padding: 0, overflow: "hidden", marginBottom: 28 }}>
        <div className="grid-2" style={{ gap: 0, alignItems: "stretch" }}>
          <div style={{ padding: 32, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <span className="hero-badge" style={{ width: "fit-content", marginBottom: 14 }}>
              <Pill size={15} /> Quầy thuốc trực thuộc MediCare
            </span>
            <h1 style={{ fontSize: "1.8rem", color: "#142B50", marginBottom: 12 }}>
              Quầy thuốc MediCare – Đồng hành an toàn sau mỗi lượt khám
            </h1>
            <p style={{ color: "#475569", marginBottom: 20 }}>
              Quầy thuốc nằm ngay tại khuôn viên phòng khám, giúp bệnh nhân nhận thuốc thuận tiện ngay sau khi bác sĩ kết luận và được dược sĩ tư vấn liều dùng tận tình.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/booking" className="btn btn-primary">
                <CalendarPlus size={17} /> Đặt lịch khám &amp; tư vấn
              </Link>
              <Link to="/services" className="btn btn-outline">
                Xem dịch vụ khám
              </Link>
            </div>
          </div>

          <div style={{ minHeight: 300 }}>
            <img
              src={clinicPharmacyImg}
              alt="Quầy thuốc MediCare"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
        </div>
      </div>

      <SectionTitle
        eyebrow="Dịch vụ dược tại phòng khám"
        title="Quy trình cấp phát & tư vấn sử dụng thuốc"
        subtitle="Hoạt động song song cùng đội ngũ bác sĩ chuyên khoa nhằm bảo đảm hiệu quả điều trị tối ưu."
      />

      <div className="grid-3" style={{ marginBottom: 28 }}>
        {PHARMACY_CAPABILITIES.map((item) => (
          <MedicineCard key={item.title} {...item} />
        ))}
      </div>

      <div className="card" style={{ background: "#F8FBFF", borderColor: "#BFDBFE" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          <div style={{ width: 46, height: 46, borderRadius: 12, background: "#E8F3FF", color: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Clock size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: "1.1rem", color: "#142B50", marginBottom: 6 }}>
              Cổng tra cứu danh mục thuốc &amp; đơn thuốc trực tuyến đang được hoàn thiện
            </h3>
            <p style={{ color: "#475569", fontSize: "0.92rem", marginBottom: 12 }}>
              Hiện tại, hệ thống trực tuyến tập trung phục vụ đặt lịch khám chuyên khoa, lựa chọn bác sĩ và dịch vụ y tế. Danh mục tồn kho thuốc, tra cứu giá thuốc trực tuyến và liên kết đơn thuốc điện tử sẽ được mở rộng ở giai đoạn nâng cấp tiếp theo.
            </p>
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap", fontSize: "0.86rem", color: "#142B50", fontWeight: 600 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <ShieldCheck size={16} color="#16A34A" /> Tư vấn trực tiếp tại quầy từ 07:30 – 17:30
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <FileCheck2 size={16} color="#2563EB" /> Cấp phát theo đơn bác sĩ MediCare
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
