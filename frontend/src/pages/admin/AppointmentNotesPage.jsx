import { useEffect, useState } from "react";
import { FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { appointmentService } from "../../services/appointmentService";
import { extractApiError } from "../../utils/errorHelper";
import { formatDateTime } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const emptyForm = {
  appointmentId: "",
  note: "",
  createdBy: "Quản trị viên"
};

export default function AppointmentNotesPage() {
  const [notes, setNotes] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadAll() {
    setLoading(true);
    try {
      const [noteData, appData] = await Promise.all([
        appointmentService.getAllNotes(),
        appointmentService.getAll()
      ]);
      setNotes(noteData);
      setAppointments(appData);
      if (!form.appointmentId && appData.length > 0) {
        setForm((prev) => ({ ...prev, appointmentId: String(appData[0].id) }));
      }
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách ghi chú.").message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    const payload = {
      appointmentId: Number(form.appointmentId),
      note: form.note,
      createdBy: form.createdBy
    };
    try {
      if (editingId) {
        await appointmentService.updateNote(editingId, payload);
        setSuccessMsg("Cập nhật ghi chú thành công!");
      } else {
        await appointmentService.createNote(payload);
        setSuccessMsg("Thêm ghi chú lịch hẹn thành công!");
      }
      setEditingId(null);
      setForm({ ...emptyForm, appointmentId: appointments[0] ? String(appointments[0].id) : "" });
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu ghi chú.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await appointmentService.deleteNote(deleteTargetId);
      setSuccessMsg(`Đã xóa ghi chú #${deleteTargetId}.`);
      setDeleteTargetId(null);
      await loadAll();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa ghi chú.").message);
    }
  };

  const filtered = notes.filter((n) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(n.appointmentId).includes(q) ||
      n.note?.toLowerCase().includes(q) ||
      n.createdBy?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Ghi chú Lịch hẹn</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Ghi nhận hướng dẫn tiếp đón, lưu ý triệu chứng hoặc yêu cầu hỗ trợ đặc biệt cho lịch hẹn.
        </p>
      </div>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <FileText size={18} color="#2563EB" />
          <h3 style={{ fontSize: "1.06rem", color: "#142B50" }}>
            {editingId ? `Cập nhật Ghi chú #${editingId}` : "Thêm Ghi chú mới"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Lịch hẹn *</label>
              <select
                className="form-control"
                value={form.appointmentId}
                onChange={(e) => setForm({ ...form, appointmentId: e.target.value })}
              >
                {appointments.map((a) => (
                  <option key={a.id} value={a.id}>#{a.id} - {a.doctorName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Người tạo *</label>
              <input
                className="form-control"
                value={form.createdBy}
                onChange={(e) => setForm({ ...form, createdBy: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Nội dung ghi chú *</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Nhập nội dung cần lưu ý..."
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm ghi chú"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm({ ...emptyForm, appointmentId: appointments[0] ? String(appointments[0].id) : "" });
                }}
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
          <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>Danh sách Ghi chú ({filtered.length})</h3>
          <div className="admin-search-box">
            <Search size={16} color="#64748B" />
            <input placeholder="Tìm mã lịch hẹn, nội dung..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? <LoadingSpinner /> : filtered.length === 0 ? <EmptyState title="Chưa có ghi chú nào" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Mã lịch hẹn</th>
                  <th>Nội dung</th>
                  <th>Người tạo</th>
                  <th>Thời gian</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((n) => (
                  <tr key={n.id}>
                    <td style={{ fontWeight: 700 }}>#{n.id}</td>
                    <td><span className="badge badge-primary">#{n.appointmentId}</span></td>
                    <td>{n.note}</td>
                    <td>{n.createdBy}</td>
                    <td>{formatDateTime(n.createdAt)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-pastel btn-sm"
                          onClick={() => {
                            setEditingId(n.id);
                            setForm({
                              appointmentId: String(n.appointmentId),
                              note: n.note || "",
                              createdBy: n.createdBy || "Quản trị viên"
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil size={14} /> Sửa
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTargetId(n.id)}>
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
        title="Xác nhận xóa ghi chú"
        message={`Bạn có chắc muốn xóa ghi chú #${deleteTargetId}?`}
        confirmText="Xóa"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
