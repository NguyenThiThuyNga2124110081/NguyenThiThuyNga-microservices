import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Eye, Pencil, Plus, Search, Stethoscope, Trash2 } from "lucide-react";
import { appointmentService } from "../../services/appointmentService";
import { getCurrentUser } from "../../services/authService";
import { patientService } from "../../services/patientService";
import { doctorService } from "../../services/doctorService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

export default function AppointmentsPage() {
  const navigate = useNavigate();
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

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [medicalServices, setMedicalServices] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ patientId: "", doctorId: "", doctorScheduleId: "", medicalServiceId: "", appointmentDateTime: "", reason: "" });

  async function loadAppointments() {
    setLoading(true);
    try {
      const [appData, patRes, docRes, schRes, svcRes] = await Promise.allSettled([
        appointmentService.getAll(),
        patientService.getAll(),
        doctorService.getAll(),
        doctorService.getSchedules(),
        medicalServiceApi.getAll()
      ]);
      if (appData.status === "fulfilled") setAppointments(appData.value);
      else setErrorMessage(extractApiError(appData.reason, "Không thể tải danh sách lịch hẹn.").message);
      if (patRes.status === "fulfilled") setPatients(patRes.value);
      if (docRes.status === "fulfilled") setDoctors(docRes.value);
      if (schRes.status === "fulfilled") setSchedules(schRes.value);
      if (svcRes.status === "fulfilled") setMedicalServices(svcRes.value);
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
        changedBy: getCurrentUser().fullName,
        changeReason: `Cập nhật trạng thái sang ${newStatus} từ ${getCurrentUser().roleLabel || "Admin"}`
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

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: "1.02rem", color: "#142B50", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={16} color="#2563EB" /> {editingId ? `Chỉnh sửa lịch hẹn #${editingId}` : "Tạo lịch hẹn khám mới"}
        </h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setErrorMessage(""); setSuccessMsg("");
            try {
              const dt = form.appointmentDateTime.length === 16 ? `${form.appointmentDateTime}:00` : form.appointmentDateTime;
              const payload = {
                patientId: Number(form.patientId),
                doctorId: Number(form.doctorId),
                doctorScheduleId: form.doctorScheduleId ? Number(form.doctorScheduleId) : null,
                appointmentDateTime: dt,
                reason: form.reason || "Đặt lịch khám từ Admin",
                items: [{ medicalServiceId: Number(form.medicalServiceId || medicalServices[0]?.id || 1), quantity: 1, symptoms: form.reason || "" }]
              };
              if (editingId) {
                await appointmentService.update(editingId, payload);
                setSuccessMsg(`Đã cập nhật lịch hẹn #${editingId} thành công!`);
              } else {
                await appointmentService.create(payload);
                setSuccessMsg("Đã tạo lịch hẹn khám mới thành công!");
              }
              setEditingId(null);
              setForm({ patientId: "", doctorId: "", doctorScheduleId: "", medicalServiceId: "", appointmentDateTime: "", reason: "" });
              await loadAppointments();
            } catch (err) {
              setErrorMessage(extractApiError(err, "Không thể lưu lịch hẹn.").message);
            }
          }}
        >
          <div className="form-grid">
            <div className="form-group">
              <label>Bệnh nhân *</label>
              <select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                <option value="">-- Chọn bệnh nhân --</option>
                {patients.map((p) => <option key={p.id} value={p.id}>#{p.id} - {p.fullName} ({p.phoneNumber})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Bác sĩ khám *</label>
              <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value, doctorScheduleId: "" })} required>
                <option value="">-- Chọn bác sĩ --</option>
                {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName} ({d.specialty})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Ca trực bác sĩ (tùy chọn)</label>
              <select value={form.doctorScheduleId} onChange={(e) => setForm({ ...form, doctorScheduleId: e.target.value })}>
                <option value="">-- Không gắn ca trực cụ thể --</option>
                {schedules.filter((s) => !form.doctorId || String(s.doctorId) === String(form.doctorId)).map((s) => (
                  <option key={s.id} value={s.id}>#{s.id} · {s.workDate} ({s.startTime}-{s.endTime}) [{s.status}]</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Dịch vụ khám *</label>
              <select value={form.medicalServiceId} onChange={(e) => setForm({ ...form, medicalServiceId: e.target.value })} required>
                <option value="">-- Chọn dịch vụ --</option>
                {medicalServices.map((sv) => <option key={sv.id} value={sv.id}>{sv.name} ({formatCurrency(sv.price)})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Ngày giờ khám *</label>
              <input type="datetime-local" value={form.appointmentDateTime} onChange={(e) => setForm({ ...form, appointmentDateTime: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Lý do khám</label>
              <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Mô tả triệu chứng / yêu cầu khám..." />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" className="btn btn-primary btn-sm">{editingId ? "Lưu cập nhật" : "Tạo lịch hẹn"}</button>
            {editingId && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingId(null); setForm({ patientId: "", doctorId: "", doctorScheduleId: "", medicalServiceId: "", appointmentDateTime: "", reason: "" }); }}>Hủy chỉnh sửa</button>}
          </div>
        </form>
      </div>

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
              <option value="CHECKED_IN">Đã tiếp nhận</option>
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
                        <option value="CHECKED_IN">CHECKED_IN</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleViewDetails(app)}>
                          <Eye size={14} /> Chi tiết
                        </button>
                        {(app.status === "CONFIRMED" || app.status === "CHECKED_IN") && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            title="Chuyển sang lập phiếu khám bệnh"
                            onClick={() => navigate(`/admin/examinations?appointmentId=${app.id}`)}
                          >
                            <Stethoscope size={14} /> Khám
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-pastel btn-sm"
                          onClick={() => {
                            setEditingId(app.id);
                            setForm({
                              patientId: app.patientId || "",
                              doctorId: app.doctorId || "",
                              doctorScheduleId: app.doctorScheduleId || "",
                              medicalServiceId: app.details?.[0]?.medicalServiceId || medicalServices[0]?.id || 1,
                              appointmentDateTime: (app.appointmentDateTime || "").slice(0, 16),
                              reason: app.reason || ""
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil size={14} /> Sửa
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
