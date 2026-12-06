import { CheckCircle2, Clock, Layers, Pill, Receipt, Stethoscope, UserCog } from "lucide-react";

const CURRENT_MODULES = [
  {
    name: "Quản lý Bệnh nhân (Patient Service - MySQL)",
    desc: "Quản lý hồ sơ bệnh nhân, địa chỉ, người liên hệ khẩn cấp, tiền sử bệnh và tra cứu an toàn theo SĐT/CCCD."
  },
  {
    name: "Quản lý Bác sĩ & Dịch vụ (Doctor Service - MySQL)",
    desc: "Quản lý danh mục chuyên khoa, hồ sơ bác sĩ, ca trực làm việc, kiểm tra/đặt chỗ slot và bảng giá dịch vụ y tế."
  },
  {
    name: "Quản lý Lịch hẹn (Appointment Service - SQL Server)",
    desc: "Tạo lịch khám liên dịch vụ qua RestClient, kiểm tra hợp lệ bệnh nhân/bác sĩ/ca trực/dịch vụ, tính tổng phí, ghi chú, nhật ký trạng thái và gửi thông báo/sự kiện bất đồng bộ qua RabbitMQ."
  },
  {
    name: "Giao tiếp Bất đồng bộ (RabbitMQ – Lab 04)",
    desc: "Appointment Service phát sự kiện qua DirectExchange (clinic.appointment.exchange) tới Patient Service (patient.appointment.history.queue) kèm Dead Letter Queue và gửi thông báo Email bất đồng bộ."
  }
];

const UPCOMING_MODULES = [
  {
    icon: Stethoscope,
    name: "Phân hệ Khám bệnh & Đơn thuốc điện tử",
    desc: "Lưu phiếu khám lâm sàng, chẩn đoán ICD, kê đơn thuốc sau khám và tái khám định kỳ."
  },
  {
    icon: Pill,
    name: "Phân hệ Quầy thuốc & Kho dược (Pharmacy Service)",
    desc: "Quản lý danh mục thuốc, lô nhập – hạn sử dụng, cảnh báo tồn kho và xuất bán theo đơn."
  },
  {
    icon: Receipt,
    name: "Phân hệ Hóa đơn & Thanh toán (Billing Service)",
    desc: "Tổng hợp hóa đơn khám bệnh + thuốc, thanh toán nhiều phương thức và báo cáo doanh thu chi tiết."
  },
  {
    icon: UserCog,
    name: "Phân hệ Nhân sự, Bảo mật & API Gateway",
    desc: "Quản lý nhân viên/dược sĩ, xác thực JWT phân quyền vai trò và định tuyến qua API Gateway."
  }
];

export default function RoadmapPage() {
  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Phạm vi Hệ thống &amp; Lộ trình Mở rộng</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Tổng hợp rõ các phân hệ đã hoàn thiện trong giai đoạn hiện tại và định hướng mở rộng tiếp theo.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <CheckCircle2 size={20} color="#16A34A" />
          <h2 style={{ fontSize: "1.12rem", color: "#142B50" }}>Các phân hệ đang vận hành (Lab 03)</h2>
        </div>

        <div className="grid-3">
          {CURRENT_MODULES.map((m) => (
            <div key={m.name} style={{ padding: 16, borderRadius: 12, background: "#F0FDF4", border: "1px solid #BBF7D0" }}>
              <span className="badge badge-success" style={{ marginBottom: 8 }}>Đã hoàn thành</span>
              <h3 style={{ fontSize: "0.98rem", color: "#14532D", marginBottom: 6 }}>{m.name}</h3>
              <p style={{ fontSize: "0.86rem", color: "#166534" }}>{m.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <Layers size={20} color="#2563EB" />
          <h2 style={{ fontSize: "1.12rem", color: "#142B50" }}>Các phân hệ giai đoạn tiếp theo (Lab 04+)</h2>
        </div>

        <div className="grid-2">
          {UPCOMING_MODULES.map((m) => {
            const IconComp = m.icon;
            return (
              <div key={m.name} style={{ padding: 18, borderRadius: 14, background: "#F8FAFC", border: "1px solid #E2E8F0", display: "flex", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "#E8F3FF", color: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <IconComp size={22} />
                </div>
                <div>
                  <span className="badge badge-warning" style={{ marginBottom: 6 }}>
                    <Clock size={12} /> Chưa phát triển trong Lab 03
                  </span>
                  <h3 style={{ fontSize: "1rem", color: "#142B50", marginBottom: 4 }}>{m.name}</h3>
                  <p style={{ fontSize: "0.86rem", color: "#64748B" }}>{m.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
