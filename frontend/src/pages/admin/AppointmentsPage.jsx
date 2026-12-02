import { useEffect, useState } from "react";
import { appointmentService } from "../../services/appointmentService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency } from "../../components/ServiceCard";
import ErrorAlert from "../../components/ErrorAlert";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [selectedFull, setSelectedFull] = useState(null);
  const [selectedDetails, setSelectedDetails] = useState([]);
  const [notes, setNotes] = useState([]);
  const [histories, setHistories] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function loadAppointments() {
    try {
      const data = await appointmentService.getAll();
      setAppointments(data);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách lịch hẹn.").message);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    setErrorMessage("");
    setSuccessMsg("");
    try {
      await appointmentService.updateStatus(id, {
        status: newStatus,
        changedBy: "Quản trị viên",
        changeReason: `Cập nhật trạng thái sang ${newStatus} từ Admin`
      });
      setSuccessMsg(`Đã cập nhật trạng thái lịch hẹn #${id} thành ${newStatus}.`);
      await loadAppointments();
      if (selectedFull?.id === id) {
        await handleViewDetails(appointments.find((a) => a.id === id) || { id, details: selectedDetails });
      }
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể cập nhật trạng thái lịch hẹn.").message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Bạn có chắc muốn xóa lịch hẹn #${id}?`)) return;
    setErrorMessage("");
    setSuccessMsg("");
    try {
      await appointmentService.remove(id);
      setSuccessMsg(`Đã xóa lịch hẹn #${id}.`);
      if (selectedFull?.id === id) setSelectedFull(null);
      await loadAppointments();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể xóa lịch hẹn.").message);
    }
  };

  const handleViewDetails = async (app) => {
    setErrorMessage("");
    setSelectedDetails(app.details || []);
    try {
      const [full, noteList, historyList] = await Promise.all([
        appointmentService.getFullDetails(app.id),
        appointmentService.getNotesByAppointment(app.id),
        appointmentService.getStatusHistories(app.id)
      ]);
      setSelectedFull(full);
      setNotes(noteList);
      setHistories(historyList);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải chi tiết lịch hẹn.").message);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!selectedFull || !newNote.trim()) return;
    setErrorMessage("");
    try {
      await appointmentService.createNote({
        appointmentId: selectedFull.id,
        note: newNote.trim(),
        createdBy: "Quản trị viên"
      });
      setNewNote("");
      const updatedNotes = await appointmentService.getNotesByAppointment(selectedFull.id);
      setNotes(updatedNotes);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể thêm ghi chú.").message);
    }
  };

  return (
    <div>
      <h1 className="section-title">Quản lý Lịch hẹn Khám bệnh (SQL Server + Liên Microservices)</h1>

      <ErrorAlert errorMessage={errorMessage} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card table-wrap" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 14 }}>Danh sách Lịch hẹn ({appointments.length})</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Mã BN</th>
              <th>Bác sĩ</th>
              <th>Chuyên khoa</th>
              <th>Thời gian</th>
              <th>Tổng phí</th>
              <th>Trạng thái</th>
              <th>Đổi trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((app) => (
              <tr key={app.id}>
                <td>#{app.id}</td>
                <td>#{app.patientId}</td>
                <td><strong>{app.doctorName}</strong></td>
                <td>{app.department}</td>
                <td>{app.appointmentDateTime?.replace("T", " ").slice(0, 16)}</td>
                <td style={{ fontWeight: 600 }}>{formatCurrency(app.totalFee)}</td>
                <td>
                  <span className={`badge ${app.status === "CONFIRMED" || app.status === "COMPLETED" ? "badge-success" : app.status === "CANCELLED" ? "badge-danger" : "badge-warning"}`}>
                    {app.status}
                  </span>
                </td>
                <td>
                  <select
                    className="form-control"
                    style={{ width: 135, padding: "5px 8px" }}
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value)}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => handleViewDetails(app)}>
                    Chi tiết
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(app.id)}>
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedFull && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3>Chi tiết Lịch hẹn #{selectedFull.id}</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedFull(null)}>
              Đóng
            </button>
          </div>

          <div className="grid-3" style={{ marginBottom: 20 }}>
            <div>
              <h4 style={{ color: "#0f766e", marginBottom: 6 }}>Thông tin Bệnh nhân</h4>
              <p>Họ tên: <strong>{selectedFull.patient?.fullName || "Không rõ"}</strong></p>
              <p>SĐT: {selectedFull.patient?.phoneNumber || "-"}</p>
              <p>CCCD: {selectedFull.patient?.identityCardNumber || "-"}</p>
            </div>
            <div>
              <h4 style={{ color: "#0f766e", marginBottom: 6 }}>Thông tin Bác sĩ</h4>
              <p>Bác sĩ: <strong>{selectedFull.doctor?.fullName || selectedFull.doctorName}</strong></p>
              <p>Chuyên khoa: {selectedFull.doctor?.specialty || selectedFull.department}</p>
              <p>Phí khám BS: {formatCurrency(selectedFull.doctor?.consultationFee || 0)}</p>
            </div>
            <div>
              <h4 style={{ color: "#0f766e", marginBottom: 6 }}>Lịch khám &amp; Lý do</h4>
              <p>Ngày giờ: {selectedFull.appointmentDateTime?.replace("T", " ")}</p>
              <p>Phòng: {selectedFull.schedule?.roomNumber || "Chưa gán ca"}</p>
              <p>Lý do: {selectedFull.reason || "-"}</p>
            </div>
          </div>

          {selectedDetails.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <h4 style={{ marginBottom: 8 }}>Dịch vụ khám đã đăng ký</h4>
              <table>
                <thead>
                  <tr>
                    <th>Dịch vụ</th>
                    <th>Số lượng</th>
                    <th>Triệu chứng</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDetails.map((d) => (
                    <tr key={d.id}>
                      <td>{d.consultationType}</td>
                      <td>{d.quantity || 1}</td>
                      <td>{d.symptoms || "-"}</td>
                      <td>{formatCurrency(d.fee)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="grid-2">
            <div>
              <h4 style={{ marginBottom: 8 }}>Ghi chú Lịch hẹn ({notes.length})</h4>
              <form onSubmit={handleAddNote} style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <input
                  type="text"
                  className="form-control"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Thêm ghi chú mới..."
                />
                <button type="submit" className="btn btn-primary btn-sm">Thêm</button>
              </form>
              {notes.map((n) => (
                <div key={n.id} style={{ padding: 8, borderBottom: "1px solid #e2e8f0", fontSize: "0.88rem" }}>
                  <strong>{n.createdBy || "Nhân viên"}:</strong> {n.note}
                </div>
              ))}
            </div>

            <div>
              <h4 style={{ marginBottom: 8 }}>Lịch sử Trạng thái ({histories.length})</h4>
              {histories.map((h) => (
                <div key={h.id} style={{ padding: 8, borderBottom: "1px solid #e2e8f0", fontSize: "0.88rem" }}>
                  <span className="badge badge-muted">{h.previousStatus || "MỚI"}</span> &rarr;{" "}
                  <span className="badge badge-primary">{h.newStatus}</span> ({h.changedBy}): {h.changeReason}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
