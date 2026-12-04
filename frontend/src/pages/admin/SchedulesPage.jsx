import { useEffect, useState } from "react";
import { CalendarClock, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { doctorService } from "../../services/doctorService";
import { extractApiError } from "../../utils/errorHelper";
import { formatDate } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

const emptyForm = {
  doctorId: "",
  workDate: getTodayDate(),
  shift: "SÁNG",
  startTime: "08:00",
  endTime: "12:00",
  maxPatients: 20,
  status: "AVAILABLE",
  roomNumber: "P.201 - Lầu 2"
};

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadAll() {
    setLoading(true);
    try {
      const [sch, doc] = await Promise.all([
        doctorService.getSchedules(),
        doctorService.getAll()
      ]);
      setSchedules(sch);
      setDoctors(doc);
      if (!form.doctorId && doc.length > 0) {
        setForm((prev) => ({ ...prev, doctorId: String(doc[0].id) }));
      }
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải dữ liệu ca trực.").message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const doctorNameMap = Object.fromEntries(doctors.map((d) => [d.id, d.fullName]));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");

    const normalizeTime = (t) => (t && t.length === 5 ? `${t}:00` : t);
    const payload = {
      doctorId: form.doctorId ? Number(form.doctorId) : null,
      workDate: form.workDate,
      shift: form.shift,
      startTime: normalizeTime(form.startTime),
      endTime: normalizeTime(form.endTime),
      maxPatients: Number(form.maxPatients),
      status: form.status,
      roomNumber: form.roomNumber
    };

    try {
      if (editingId) {
        await doctorService.updateSchedule(editingId, payload);
        setSuccessMsg("Cập nhật ca trực thành công!");
      } else {
        await doctorService.createSchedule(payload);
        setSuccessMsg("Thêm ca trực mới thành công!");
      }
      setEditingId(null);
      setForm({ ...emptyForm, doctorId: doctors[0] ? String(doctors[0].id) : "" });
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu ca trực.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleEdit = (s) => {
    setEditingId(s.id);
    setForm({
      doctorId: String(s.doctorId),
      workDate: s.workDate || getTodayDate(),
      shift: s.shift || "SÁNG",
      startTime: s.startTime ? s.startTime.slice(0, 5) : "08:00",
      endTime: s.endTime ? s.endTime.slice(0, 5) : "12:00",
      maxPatients: s.maxPatients || 20,
      status: s.status || "AVAILABLE",
      roomNumber: s.roomNumber || ""
    });
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await doctorService.deleteSchedule(deleteTargetId);
      setSuccessMsg(`Đã xóa ca trực #${deleteTargetId}.`);
      setDeleteTargetId(null);
      await loadAll();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa ca trực.").message);
    }
  };

  const filteredSchedules = schedules.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const docName = (doctorNameMap[s.doctorId] || "").toLowerCase();
    return (
      docName.includes(q) ||
      s.workDate?.includes(q) ||
      s.roomNumber?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Ca trực Bác sĩ</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Phân công lịch làm việc, giới hạn lượt tiếp nhận và phòng khám cho từng bác sĩ.
        </p>
      </div>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <CalendarClock size={18} color="#2563EB" />
          <h3 style={{ fontSize: "1.06rem", color: "#142B50" }}>
            {editingId ? `Cập nhật Ca trực #${editingId}` : "Phân công Ca trực mới"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Bác sĩ *</label>
              <select
                className="form-control"
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullName} ({d.specialty})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Ngày trực *</label>
              <input
                type="date"
                className="form-control"
                value={form.workDate}
                onChange={(e) => setForm({ ...form, workDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Ca làm việc *</label>
              <select
                className="form-control"
                value={form.shift}
                onChange={(e) => setForm({ ...form, shift: e.target.value })}
              >
                <option value="SÁNG">SÁNG</option>
                <option value="CHIỀU">CHIỀU</option>
                <option value="TỐI">TỐI</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Giờ bắt đầu *</label>
              <input
                type="time"
                className="form-control"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Giờ kết thúc *</label>
              <input
                type="time"
                className="form-control"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Số bệnh nhân tối đa *</label>
              <input
                type="number"
                min={1}
                className="form-control"
                value={form.maxPatients}
                onChange={(e) => setForm({ ...form, maxPatients: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phòng khám *</label>
              <input
                className="form-control"
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Trạng thái ca trực</label>
              <select
                className="form-control"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="AVAILABLE">Còn lịch (AVAILABLE)</option>
                <option value="FULL">Đã đầy (FULL)</option>
                <option value="CANCELLED">Đã hủy (CANCELLED)</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm ca trực"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm({ ...emptyForm, doctorId: doctors[0] ? String(doctors[0].id) : "" });
                }}
              >
                Hủy chỉnh sửa
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
          <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>
            Danh sách Ca trực ({filteredSchedules.length})
          </h3>
          <div className="admin-search-box" style={{ minWidth: 260 }}>
            <Search size={16} color="#64748B" />
            <input
              placeholder="Tìm bác sĩ, ngày trực, phòng..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : filteredSchedules.length === 0 ? (
          <EmptyState title="Không tìm thấy ca trực phù hợp" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Bác sĩ</th>
                  <th>Ngày trực</th>
                  <th>Ca</th>
                  <th>Khung giờ</th>
                  <th>Phòng</th>
                  <th>Đã đặt / Tối đa</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredSchedules.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 700, color: "#142B50" }}>#{s.id}</td>
                    <td style={{ fontWeight: 600 }}>{doctorNameMap[s.doctorId] || `BS #${s.doctorId}`}</td>
                    <td>{formatDate(s.workDate)}</td>
                    <td>{s.shift}</td>
                    <td>{s.startTime?.slice(0, 5)} – {s.endTime?.slice(0, 5)}</td>
                    <td>{s.roomNumber}</td>
                    <td>{s.bookedCount || 0} / {s.maxPatients}</td>
                    <td><StatusBadge status={s.status} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" className="btn btn-pastel btn-sm" onClick={() => handleEdit(s)}>
                          <Pencil size={14} /> Sửa
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTargetId(s.id)}>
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

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Xác nhận xóa ca trực"
        message={`Bạn có chắc muốn xóa ca trực #${deleteTargetId}?`}
        confirmText="Xóa ca trực"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
