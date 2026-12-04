import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, Plus, Search, Trash2 } from "lucide-react";
import { appointmentService } from "../../services/appointmentService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

export default function AppointmentsPage() {
  const [searchParams] = useSearchParams();
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedFull, setSelectedFull] = useState(null);
  const [selectedDetails, setSelectedDetails] = useState([]);
  const [notes, setNotes] = useState([]);
  const [histories, setHistories] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function loadAppointments() {
    setLoading(true);
    try {
      const data = await appointmentService.getAll();
      setAppointments(data);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách lịch hẹn.").message);
    } finally {
      setLoading(false);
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
        await handleViewDetails({ id, details: selectedDetails });
      }
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể cập nhật trạng thái lịch hẹn.").message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setErrorMessage("");
    setSuccessMsg("");
    try {
      await appointmentService.remove(deleteTargetId);
      setSuccessMsg(`Đã xóa lịch hẹn #${deleteTargetId}.`);
      if (selectedFull?.id === deleteTargetId) setSelectedFull(null);
      setDeleteTargetId(null);
      await loadAppointments();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa lịch hẹn.").message);
    }
  };

  const handleViewDetails = async (app) => {
    setErrorMessage("");
    if (app.details) setSelectedDetails(app.details);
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
      setSuccessMsg("Đã thêm ghi chú cho lịch hẹn.");
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể thêm ghi chú.").message);
    }
  };

  const filtered = appointments.filter((a) => {
    const matchesStatus = !statusFilter || a.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(a.id).includes(q) ||
      String(a.patientId).includes(q) ||
      a.doctorName?.toLowerCase().includes(q) ||
      a.department?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Lịch hẹn Khám bệnh</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Theo dõi, xác nhận, hoàn thành hoặc hủy lịch hẹn; xem tổng hợp bệnh nhân, bác sĩ, dịch vụ và ghi chú.
        </p>
      </div>

      <ErrorAlert errorMessage={errorMessage} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <div className="admin-search-box" style={{ minWidth: 260 }}>
              <Search size={16} color="#64748B" />
              <input
                placeholder="Tìm mã lịch, mã BN, bác sĩ, khoa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-control"
              style={{ width: 190 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="PENDING">Chờ xác nhận</option>
              <option value="CONFIRMED">Đã xác nhận</option>
              <option value="COMPLETED">Hoàn thành</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>
          <span className="badge badge-primary">{filtered.length} lịch hẹn</span>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : filtered.length === 0 ? (
          <EmptyState title="Không có lịch hẹn nào khớp điều kiện" />
        ) : (
          <div className="table-wrap">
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
                  <th>Cập nhật</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => (
                  <tr key={app.id}>
                    <td style={{ fontWeight: 700, color: "#142B50" }}>#{app.id}</td>
                    <td>#{app.patientId}</td>
                    <td style={{ fontWeight: 600 }}>{app.doctorName}</td>
                    <td>{app.department}</td>
                    <td>{formatDateTime(app.appointmentDateTime)}</td>
                    <td className="price-text">{formatCurrency(app.totalFee)}</td>
                    <td><StatusBadge status={app.status} /></td>
                    <td>
                      <select
                        className="form-control"
                        style={{ padding: "5px 8px", fontSize: "0.82rem", width: 138 }}
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleViewDetails(app)}>
                          <Eye size={14} /> Chi tiết
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTargetId(app.id)}>
                          <Trash2 size={14} /> Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedFull && (
        <div className="card" style={{ borderColor: "#93C5FD" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ fontSize: "1.12rem", color: "#142B50" }}>
              Chi tiết Lịch hẹn #{selectedFull.id}
            </h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedFull(null)}>
              Đóng
            </button>
          </div>

          <div className="grid-2" style={{ marginBottom: 16 }}>
            <div style={{ padding: 14, borderRadius: 12, background: "#F8FAFC" }}>
              <h4 style={{ fontSize: "0.94rem", color: "#142B50", marginBottom: 6 }}>Thông tin Bệnh nhân</h4>
              {selectedFull.patient ? (
                <div style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.7 }}>
                  <div>Họ tên: <strong>{selectedFull.patient.fullName}</strong></div>
                  <div>SĐT: {selectedFull.patient.phoneNumber}</div>
                  <div>CCCD: {selectedFull.patient.identityCardNumber}</div>
                </div>
              ) : (
                <p style={{ color: "#DC2626", fontSize: "0.86rem" }}>Không truy xuất được hồ sơ bệnh nhân.</p>
              )}
            </div>

            <div style={{ padding: 14, borderRadius: 12, background: "#F8FAFC" }}>
              <h4 style={{ fontSize: "0.94rem", color: "#142B50", marginBottom: 6 }}>Bác sĩ phụ trách</h4>
              {selectedFull.doctor ? (
                <div style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.7 }}>
                  <div>Bác sĩ: <strong>{selectedFull.doctor.fullName}</strong></div>
                  <div>Chuyên khoa: {selectedFull.doctor.specialty}</div>
                  <div>Phí khám: <strong className="price-text">{formatCurrency(selectedFull.doctor.consultationFee)}</strong></div>
                </div>
              ) : (
                <p style={{ fontSize: "0.88rem" }}>Bác sĩ: {selectedFull.doctorName}</p>
              )}
            </div>
          </div>

          {selectedDetails.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <h4 style={{ fontSize: "0.95rem", color: "#142B50", marginBottom: 8 }}>Chi tiết dịch vụ</h4>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Dịch vụ</th>
                      <th>SL</th>
                      <th>Triệu chứng</th>
                      <th>Phí</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDetails.map((d) => (
                      <tr key={d.id}>
                        <td style={{ fontWeight: 600 }}>{d.consultationType}</td>
                        <td>{d.quantity}</td>
                        <td>{d.symptoms || "—"}</td>
                        <td className="price-text">{formatCurrency(d.fee)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid-2">
            <div>
              <h4 style={{ fontSize: "0.95rem", color: "#142B50", marginBottom: 8 }}>
                Ghi chú ({notes.length})
              </h4>
              <form onSubmit={handleAddNote} style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <input
                  className="form-control"
                  placeholder="Nhập ghi chú mới..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={14} /> Thêm
                </button>
              </form>
              {notes.map((n) => (
                <p key={n.id} style={{ fontSize: "0.86rem", marginBottom: 5, color: "#334155" }}>
                  • <strong>{n.createdBy}:</strong> {n.note}
                </p>
              ))}
            </div>

            <div>
              <h4 style={{ fontSize: "0.95rem", color: "#142B50", marginBottom: 8 }}>
                Lịch sử trạng thái ({histories.length})
              </h4>
              {histories.map((h) => (
                <p key={h.id} style={{ fontSize: "0.85rem", marginBottom: 5, color: "#475569" }}>
                  • <strong>{h.oldStatus || "MỚI"} → {h.newStatus}</strong> ({h.changedBy}) — {h.changeReason}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Xác nhận xóa lịch hẹn"
        message={`Thao tác này sẽ xóa vĩnh viễn lịch hẹn #${deleteTargetId}. Khuyên dùng chuyển trạng thái sang CANCELLED nếu muốn lưu vết lịch sử. Bạn vẫn muốn xóa?`}
        confirmText="Xóa vĩnh viễn"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
