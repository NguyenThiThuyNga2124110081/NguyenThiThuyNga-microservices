import { useEffect, useState } from "react";
import { Activity, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { patientService } from "../../services/patientService";
import { extractApiError } from "../../utils/errorHelper";
import { formatDate } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const emptyForm = {
  patientId: "",
  conditionName: "",
  diagnosedDate: "",
  treatment: "",
  notes: ""
};

export default function MedicalHistoriesPage() {
  const [patients, setPatients] = useState([]);
  const [histories, setHistories] = useState([]);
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
      const [pList, hList] = await Promise.all([
        patientService.getAll(),
        patientService.getAllMedicalHistories()
      ]);
      setPatients(pList);
      setHistories(hList);
      if (!form.patientId && pList.length > 0) {
        setForm((prev) => ({ ...prev, patientId: String(pList[0].id) }));
      }
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải tiền sử bệnh lý.").message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const patientMap = Object.fromEntries(patients.map((p) => [p.id, p.fullName]));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    const payload = {
      ...form,
      patientId: form.patientId ? Number(form.patientId) : null
    };
    try {
      if (editingId) {
        await patientService.updateMedicalHistory(editingId, payload);
        setSuccessMsg("Cập nhật tiền sử bệnh lý thành công!");
      } else {
        await patientService.createMedicalHistory(payload);
        setSuccessMsg("Thêm tiền sử bệnh lý thành công!");
      }
      setEditingId(null);
      setForm({ ...emptyForm, patientId: patients[0] ? String(patients[0].id) : "" });
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu tiền sử bệnh lý.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await patientService.deleteMedicalHistory(deleteTargetId);
      setSuccessMsg(`Đã xóa bản ghi tiền sử #${deleteTargetId}.`);
      setDeleteTargetId(null);
      await loadAll();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa bản ghi.").message);
    }
  };

  const filtered = histories.filter((h) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      h.conditionName?.toLowerCase().includes(q) ||
      h.treatment?.toLowerCase().includes(q) ||
      (patientMap[h.patientId] || "").toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Tiền sử Bệnh lý</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Ghi nhận bệnh nền, dị ứng thuốc và phác đồ điều trị dài hạn của bệnh nhân.
        </p>
      </div>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <Activity size={18} color="#2563EB" />
          <h3 style={{ fontSize: "1.06rem", color: "#142B50" }}>
            {editingId ? `Cập nhật Tiền sử #${editingId}` : "Thêm Tiền sử Bệnh lý mới"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Bệnh nhân *</label>
              <select
                className="form-control"
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>#{p.id} - {p.fullName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tên bệnh lý / Dị ứng *</label>
              <input
                className="form-control"
                value={form.conditionName}
                onChange={(e) => setForm({ ...form, conditionName: e.target.value })}
                placeholder="Tăng huyết áp, Dị ứng Penicillin..."
              />
            </div>
            <div className="form-group">
              <label className="form-label">Ngày chẩn đoán *</label>
              <input
                type="date"
                className="form-control"
                value={form.diagnosedDate}
                onChange={(e) => setForm({ ...form, diagnosedDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phương pháp điều trị</label>
              <input
                className="form-control"
                value={form.treatment}
                onChange={(e) => setForm({ ...form, treatment: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ gridColumn: "span 2" }}>
              <label className="form-label">Ghi chú bác sĩ</label>
              <input
                className="form-control"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm tiền sử"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm({ ...emptyForm, patientId: patients[0] ? String(patients[0].id) : "" });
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
          <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>Danh sách Tiền sử ({filtered.length})</h3>
          <div className="admin-search-box">
            <Search size={16} color="#64748B" />
            <input placeholder="Tìm bệnh nhân, tên bệnh lý..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? <LoadingSpinner /> : filtered.length === 0 ? <EmptyState title="Chưa có dữ liệu tiền sử bệnh lý" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Bệnh nhân</th>
                  <th>Tình trạng bệnh</th>
                  <th>Ngày chẩn đoán</th>
                  <th>Điều trị</th>
                  <th>Ghi chú</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((h) => (
                  <tr key={h.id}>
                    <td style={{ fontWeight: 700 }}>#{h.id}</td>
                    <td>{patientMap[h.patientId] || `BN #${h.patientId}`}</td>
                    <td style={{ fontWeight: 600, color: "#142B50" }}>{h.conditionName}</td>
                    <td>{formatDate(h.diagnosedDate)}</td>
                    <td>{h.treatment || "—"}</td>
                    <td>{h.notes || "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-pastel btn-sm"
                          onClick={() => {
                            setEditingId(h.id);
                            setForm({
                              patientId: String(h.patientId),
                              conditionName: h.conditionName || "",
                              diagnosedDate: h.diagnosedDate || "",
                              treatment: h.treatment || "",
                              notes: h.notes || ""
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil size={14} /> Sửa
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTargetId(h.id)}>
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
        title="Xác nhận xóa tiền sử bệnh lý"
        message={`Bạn có chắc muốn xóa bản ghi #${deleteTargetId}?`}
        confirmText="Xóa"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
