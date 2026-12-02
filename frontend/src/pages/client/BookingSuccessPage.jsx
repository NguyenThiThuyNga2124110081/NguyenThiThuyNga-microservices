import { Link, useLocation } from "react-router-dom";
import { formatCurrency } from "../../components/ServiceCard";

export default function BookingSuccessPage() {
  const { state } = useLocation();
  const appointment = state?.appointment;

  if (!appointment) {
    return (
      <div className="card" style={{ textAlign: "center", padding: 40 }}>
        <h2 style={{ marginBottom: 12 }}>Chưa có thông tin đặt lịch mới</h2>
        <p style={{ color: "#64748b", marginBottom: 20 }}>
          Bạn có thể quay lại trang đặt lịch để tạo phiếu đăng ký khám mới hoặc tra cứu lịch hẹn.
        </p>
        <Link to="/booking" className="btn btn-primary">
          Đi tới Đặt lịch khám
        </Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 760, margin: "0 auto" }}>
      <div className="alert alert-success" style={{ textAlign: "center", fontSize: "1.05rem" }}>
        <strong>Đặt lịch khám thành công!</strong> Phiếu đăng ký khám đã được lưu vào hệ thống.
      </div>

      <h2 style={{ marginBottom: 16 }}>Thông tin Phiếu khám #{appointment.id}</h2>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div>
          <p><strong>Mã lịch hẹn:</strong> #{appointment.id}</p>
          <p><strong>Mã bệnh nhân:</strong> #{appointment.patientId}</p>
          <p><strong>Bác sĩ phụ trách:</strong> {appointment.doctorName}</p>
          <p><strong>Chuyên khoa:</strong> {appointment.department}</p>
        </div>
        <div>
          <p><strong>Thời gian khám:</strong> {appointment.appointmentDateTime?.replace("T", " ")}</p>
          <p><strong>Trạng thái:</strong> <span className="badge badge-warning">{appointment.status}</span></p>
          <p><strong>Lý do khám:</strong> {appointment.reason || "Không có"}</p>
          <p><strong>Tổng chi phí:</strong> <span className="price-text">{formatCurrency(appointment.totalFee)}</span></p>
        </div>
      </div>

      {appointment.details && appointment.details.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: "1rem", marginBottom: 10 }}>Chi tiết dịch vụ đã đăng ký</h3>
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
                    <td>{d.consultationType}</td>
                    <td>{d.quantity || 1}</td>
                    <td>{d.estimatedDurationMinutes || 30} phút</td>
                    <td>{d.symptoms || "-"}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(d.fee)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 12 }}>
        <Link to="/appointments" className="btn btn-primary">
          Xem danh sách lịch hẹn
        </Link>
        <Link to="/booking" className="btn btn-secondary">
          Đặt thêm lịch khám
        </Link>
      </div>
    </div>
  );
}
