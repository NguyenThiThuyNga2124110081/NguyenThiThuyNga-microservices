import { useEffect, useState } from "react";
import { FolderKanban, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { doctorService } from "../../services/doctorService";
import { extractApiError } from "../../utils/errorHelper";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const ICON_OPTIONS = [
  "heart",
  "stethoscope",
  "baby",
  "sparkles",
  "ear",
  "eye",
  "smile",
  "bone",
  "wind",
  "activity"
];

const emptyForm = {
  name: "",
  description: "",
  iconName: "stethoscope",
  isActive: true
};

export default function SpecialtiesAdminPage() {
  const [specialties, setSpecialties] = useState([]);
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
      const data = await doctorService.getSpecialties();
      setSpecialties(data);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách chuyên khoa.").message);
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
    try {
      if (editingId) {
        await doctorService.updateSpecialty(editingId, form);
        setSuccessMsg("Cập nhật chuyên khoa thành công!");
      } else {
        await doctorService.createSpecialty(form);
        setSuccessMsg("Thêm chuyên khoa mới thành công!");
      }
      setEditingId(null);
      setForm(emptyForm);
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu chuyên khoa.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await doctorService.deleteSpecialty(deleteTargetId);
      setSuccessMsg(`Đã xóa chuyên khoa #${deleteTargetId}.`);
      setDeleteTargetId(null);
      await loadAll();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa chuyên khoa.").message);
    }
  };

  const filtered = specialties.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return s.name?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q);
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Chuyên khoa</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Quản lý danh mục chuyên khoa hiển thị trên trang chủ Khách hàng và phân nhóm Bác sĩ.
        </p>
      </div>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <FolderKanban size={18} color="#2563EB" />
          <h3 style={{ fontSize: "1.06rem", color: "#142B50" }}>
            {editingId ? `Cập nhật Chuyên khoa #${editingId}` : "Thêm Chuyên khoa mới"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Tên chuyên khoa *</label>
              <input
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Khoa Tiêu Hóa"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Biểu tượng</label>
              <select
                className="form-control"
                value={form.iconName}
                onChange={(e) => setForm({ ...form, iconName: e.target.value })}
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Trạng thái</label>
              <select
                className="form-control"
                value={String(form.isActive)}
                onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
              >
                <option value="true">Đang hoạt động</option>
                <option value="false">Tạm ẩn</option>
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Mô tả chuyên khoa</label>
              <input
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm chuyên khoa"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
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
          <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>Danh sách Chuyên khoa ({filtered.length})</h3>
          <div className="admin-search-box">
            <Search size={16} color="#64748B" />
            <input placeholder="Tìm tên chuyên khoa..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? <LoadingSpinner /> : filtered.length === 0 ? <EmptyState title="Chưa có chuyên khoa nào" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên chuyên khoa</th>
                  <th>Icon</th>
                  <th>Mô tả</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sp) => (
                  <tr key={sp.id}>
                    <td style={{ fontWeight: 700 }}>#{sp.id}</td>
                    <td style={{ fontWeight: 600, color: "#142B50" }}>{sp.name}</td>
                    <td><code>{sp.iconName}</code></td>
                    <td>{sp.description || "—"}</td>
                    <td>
                      <span className={`badge ${sp.isActive ? "badge-success" : "badge-muted"}`}>
                        {sp.isActive ? "Hoạt động" : "Tạm ẩn"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-pastel btn-sm"
                          onClick={() => {
                            setEditingId(sp.id);
                            setForm({
                              name: sp.name || "",
                              description: sp.description || "",
                              iconName: sp.iconName || "stethoscope",
                              isActive: Boolean(sp.isActive)
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil size={14} /> Sửa
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTargetId(sp.id)}>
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
        title="Xác nhận xóa chuyên khoa"
        message={`Bạn có chắc muốn xóa chuyên khoa #${deleteTargetId}?`}
        confirmText="Xóa"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
