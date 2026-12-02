import { useEffect, useState } from "react";
import { patientService } from "../../services/patientService";
import { appointmentService } from "../../services/appointmentService";
import { formatCurrency } from "../../components/ServiceCard";

export default function MyAppointmentsPage() {
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const pList = await patientService.getAll();
        setPatients(pList);
        const allApps = await appointmentService.getAll();
        setAppointments(allApps);
      } catch {
        setError("Không thể tải danh sách lịch hẹn từ backend.");
      }
    }
    load();
  }, []);

  const handleFilter = async (selectedId) => {
    setPatientId(selectedId);
    setSelectedDetail(null);
    try {
      const data = selectedId
        ? await appointmentService.getByPatientId(selectedId)
        : await appointmentService.getAll();
      setAppointments(data);
    } catch {
      setError("Lỗi khi lọc lịch hẹn theo bệnh nhân.");
    }
  };

  const handleViewFullDetails = async (id) => {
    try {
      const full = await appointmentService.getFullDetails(id);
      setSelectedDetail(full);
    } catch {
      setError("Không thể tải chi tiết tổng hợp từ các Microservices.");
    }
  };

  const handleCancelAppointment = async (id) => {
    if (!window.confirm(`Bạn muốn hủy lịch hẹn #${id}?`)) return;
    setError("");
    try {
      await appointmentService.updateStatus(id, {
        status: "CANCELLED",
        changedBy: "Bệnh nhân (Client)",
        changeReason: "Bệnh nhân gửi yêu cầu hủy lịch trên trang tra cứu"
      });
      await handleFilter(patientId);
    } catch {
      setError("Không thể hủy lịch hẹn này.");
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <h1 className="section-title" style={{ marginBottom: 0 }}>Tra cứu Lịch hẹn Khám bệnh</h1>
        <select
          className="form-control"
          style={{ width: 280 }}
          value={patientId}
          onChange={(e) => handleFilter(e.target.value)}
        >
          <option value="">Tất cả bệnh nhân</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              #{p.id} - {p.fullName}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card table-wrap" style={{ marginBottom: 20 }}>
        <table>
          <thead>
            <tr>
              <th>Mã</th>
              <th>Mã BN</th>
              <th>Bác sĩ</th>
              <th>Chuyên khoa</th>
              <th>Thời gian khám</th>
              <th>Tổng phí</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((app) => (
              <tr key={app.id}>
                <td>#{app.id}</td>
                <td>#{app.patientId}</td>
                <td>{app.doctorName}</td>
                <td>{app.department}</td>
                <td>{app.appointmentDateTime?.replace("T", " ").slice(0, 16)}</td>
                <td style={{ fontWeight: 600 }}>{formatCurrency(app.totalFee)}</td>
                <td>
                  <span className={`badge ${app.status === "CONFIRMED" || app.status === "COMPLETED" ? "badge-success" : app.status === "CANCELLED" ? "badge-danger" : "badge-warning"}`}>
                    {app.status}
                  </span>
                </td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleViewFullDetails(app.id)}
                  >
                    Chi tiết
                  </button>
                  {(app.status === "PENDING" || app.status === "CONFIRMED") && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancelAppointment(app.id)}
                    >
                      Hủy lịch
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedDetail && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3>Chi tiết Lịch hẹn #{selectedDetail.id} (Tổng hợp 3 Microservices)</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedDetail(null)}>
              Đóng
            </button>
          </div>
          <div className="grid-3">
            <div>
              <h4 style={{ marginBottom: 6, color: "#0f766e" }}>Bệnh nhân (MySQL 8081)</h4>
              <p>Họ tên: <strong>{selectedDetail.patient?.fullName || "Không có"}</strong></p>
              <p>SĐT: {selectedDetail.patient?.phoneNumber || "-"}</p>
              <p>CCCD: {selectedDetail.patient?.identityCardNumber || "-"}</p>
            </div>
            <div>
              <h4 style={{ marginBottom: 6, color: "#0f766e" }}>Bác sĩ (MySQL 8083)</h4>
              <p>Bác sĩ: <strong>{selectedDetail.doctor?.fullName || selectedDetail.doctorName}</strong></p>
              <p>Chuyên khoa: {selectedDetail.doctor?.specialty || selectedDetail.department}</p>
              <p>Phí khám: {formatCurrency(selectedDetail.doctor?.consultationFee || 0)}</p>
            </div>
            <div>
              <h4 style={{ marginBottom: 6, color: "#0f766e" }}>Lịch hẹn (SQL Server 8082)</h4>
              <p>Thời gian: {selectedDetail.appointmentDateTime?.replace("T", " ")}</p>
              <p>Lý do: {selectedDetail.reason || "-"}</p>
              <p>Phòng khám: {selectedDetail.schedule?.roomNumber || "Chưa gán ca"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
