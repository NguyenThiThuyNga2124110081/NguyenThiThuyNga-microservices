import { useEffect, useState } from "react";
import { RefreshCw, Search, Trash2, Workflow } from "lucide-react";
import { patientService } from "../../services/patientService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

export default function PatientAppointmentHistoriesPage() {
  const [histories, setHistories] = useState([]);
  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function loadAll() {
    setLoading(true);
    setErrorMessage("");
    try {
      const data = await patientService.getAllAppointmentHistories();
      setHistories(data);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải lịch sử đặt lịch đồng bộ từ Patient Service.").message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await patientService.deleteAppointmentHistory(deleteTargetId);
      setSuccessMsg(`Đã xóa bản ghi lịch sử #${deleteTargetId}.`);
      setDeleteTargetId(null);
      await loadAll();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa bản ghi.").message);
    }
  };

  const filtered = histories.filter((h) => {
    const matchEvent = !eventFilter || h.eventType === eventFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      String(h.appointmentId).includes(q) ||
      h.patientName?.toLowerCase().includes(q) ||
      h.doctorName?.toLowerCase().includes(q) ||
      h.department?.toLowerCase().includes(q);
    return matchEvent && matchSearch;
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div>
          <h1 className="section-title" style={{ marginBottom: 4 }}>Lịch sử Đặt lịch Bệnh nhân (Đồng bộ RabbitMQ)</h1>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            Dữ liệu được Patient Service lắng nghe bất đồng bộ từ Appointment Service qua hàng đợi RabbitMQ (`patient.appointment.history.queue`).
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={loadAll}>
          <RefreshCw size={15} /> Làm mới
        </button>
      </div>

      <div className="alert alert-info" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
        <Workflow size={18} color="#2563EB" />
        <span style={{ fontSize: "0.88rem" }}>
          Exchange: <strong>clinic.appointment.exchange</strong> &bull; Routing Key: <strong>appointment.created</strong> &bull; Consumer DB: <strong>MySQL (patient_db.patient_appointment_histories)</strong>
        </span>
      </div>

      <ErrorAlert errorMessage={errorMessage} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <div className="admin-search-box" style={{ minWidth: 260 }}>
              <Search size={16} color="#64748B" />
              <input
                placeholder="Tìm mã lịch hẹn, tên BN, bác sĩ, khoa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-control"
              style={{ width: 230 }}
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
            >
              <option value="">Tất cả loại sự kiện</option>
              <option value="APPOINTMENT_CREATED">APPOINTMENT_CREATED</option>
              <option value="APPOINTMENT_STATUS_UPDATED">APPOINTMENT_STATUS_UPDATED</option>
            </select>
          </div>
          <span className="badge badge-primary">{filtered.length} bản ghi</span>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Chưa có bản ghi lịch sử đồng bộ nào"
            description="Hãy tạo lịch khám mới hoặc cập nhật trạng thái lịch hẹn để kiểm tra RabbitMQ đồng bộ dữ liệu sang Patient Service."
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Mã lịch hẹn</th>
                  <th>Bệnh nhân</th>
                  <th>Bác sĩ / Khoa</th>
                  <th>Thời gian khám</th>
                  <th>Chi phí</th>
                  <th>Sự kiện</th>
                  <th>Trạng thái</th>
                  <th>Ghi nhận lúc</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((h) => (
                  <tr key={h.id}>
                    <td style={{ fontWeight: 700 }}>#{h.id}</td>
                    <td><span className="badge badge-primary">#{h.appointmentId}</span></td>
                    <td style={{ fontWeight: 600 }}>{h.patientName || `BN #${h.patientId}`}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: "#142B50" }}>{h.doctorName}</div>
                      <div style={{ fontSize: "0.78rem", color: "#64748B" }}>{h.department}</div>
                    </td>
                    <td>{formatDateTime(h.appointmentDateTime)}</td>
                    <td className="price-text">{formatCurrency(h.totalFee)}</td>
                    <td><code>{h.eventType}</code></td>
                    <td><StatusBadge status={h.status} /></td>
                    <td>{formatDateTime(h.recordedAt)}</td>
                    <td>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTargetId(h.id)}>
                        <Trash2 size={14} /> Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Xác nhận xóa bản ghi lịch sử"
        message={`Bạn có chắc muốn xóa bản ghi lịch sử đồng bộ #${deleteTargetId}?`}
        confirmText="Xóa"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
