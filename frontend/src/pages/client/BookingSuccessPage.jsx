import { Link, useLocation } from "react-router-dom";
import { CalendarPlus, CheckCircle2, ClipboardCheck, Home, Search } from "lucide-react";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import StatusBadge from "../../components/StatusBadge";

export default function BookingSuccessPage() {
  const { state } = useLocation();
  const appointment = state?.appointment;
  const patientInfo = state?.patientInfo;

  if (!appointment) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ textAlign: "center", padding: 48, maxWidth: 640, margin: "0 auto" }}>
          <h2 style={{ color: "#142B50", marginBottom: 10 }}>Chưa có thông tin phiếu khám mới</h2>
          <p style={{ color: "#64748B", marginBottom: 22 }}>
            Bạn có thể tạo lịch hẹn mới hoặc tra cứu tình trạng các lịch hẹn đã đặt trước đó.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/booking" className="btn btn-primary">
              <CalendarPlus size={17} /> Đặt lịch khám mới
            </Link>
            <Link to="/appointments" className="btn btn-outline">
              <Search size={17} /> Tra cứu lịch hẹn
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 32 }}>
      <div className="card" style={{ maxWidth: 820, margin: "0 auto", padding: 32 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: "#DCFCE7",
              color: "#16A34A",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 14
            }}
          >
            <CheckCircle2 size={40} />
          </div>
          <h1 style={{ fontSize: "1.65rem", color: "#142B50", marginBottom: 6 }}>
            Đặt lịch khám thành công!
          </h1>
          <p style={{ color: "#475569" }}>
            Phiếu đăng ký khám <strong>#{appointment.id}</strong> đã được ghi nhận trên hệ thống MediCare.
          </p>
        </div>

        <div className="grid-2" style={{ marginBottom: 24, padding: 20, background: "#F8FAFC", borderRadius: 14, border: "1px solid #E2E8F0" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: "0.92rem" }}>
            <div><strong>Mã lịch hẹn:</strong> #{appointment.id}</div>
            <div><strong>Bệnh nhân:</strong> {patientInfo?.fullName || `Hồ sơ #${appointment.patientId}`}</div>
            <div><strong>Bác sĩ phụ trách:</strong> {appointment.doctorName}</div>
            <div><strong>Chuyên khoa:</strong> {appointment.department}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: "0.92rem" }}>
            <div><strong>Thời gian khám:</strong> {formatDateTime(appointment.appointmentDateTime)}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <strong>Trạng thái:</strong> <StatusBadge status={appointment.status} />
            </div>
            <div><strong>Lý do khám:</strong> {appointment.reason || "Khám bệnh theo lịch hẹn"}</div>
            <div>
              <strong>Tổng chi phí dự kiến:</strong>{" "}
              <span className="price-text" style={{ fontSize: "1.12rem" }}>{formatCurrency(appointment.totalFee)}</span>
            </div>
          </div>
        </div>

        {appointment.details && appointment.details.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: "1.02rem", color: "#142B50", marginBottom: 10 }}>
              Chi tiết dịch vụ đã đăng ký
            </h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tên dịch vụ</th>
                    <th>Số lượng</th>
                    <th>Thời lượng</th>
                    <th>Triệu chứng</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {appointment.details.map((d) => (
                    <tr key={d.id}>
                      <td style={{ fontWeight: 600 }}>{d.consultationType}</td>
                      <td>{d.quantity || 1}</td>
                      <td>{d.estimatedDurationMinutes || 30} phút</td>
                      <td>{d.symptoms || "—"}</td>
                      <td className="price-text">{formatCurrency(d.fee)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="alert alert-info" style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, marginBottom: 6 }}>
            <ClipboardCheck size={17} /> Hướng dẫn chuẩn bị khi đến khám
          </div>
          <ul style={{ paddingLeft: 18, fontSize: "0.88rem", lineHeight: 1.7 }}>
            <li>Vui lòng có mặt trước giờ hẹn 10–15 phút tại quầy tiếp nhận MediCare.</li>
            <li>Mang theo CCCD/CMND và các kết quả xét nghiệm, đơn thuốc cũ (nếu có).</li>
            <li>Bạn có thể dùng Mã lịch hẹn <strong>#{appointment.id}</strong> hoặc Số điện thoại để tra cứu lại bất cứ lúc nào.</li>
          </ul>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link to={`/appointments?code=${appointment.id}`} className="btn btn-primary">
            <Search size={17} /> Tra cứu lịch hẹn
          </Link>
          <Link to="/booking" className="btn btn-outline">
            <CalendarPlus size={17} /> Đặt thêm lịch khám
          </Link>
          <Link to="/" className="btn btn-outline">
            <Home size={17} /> Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
