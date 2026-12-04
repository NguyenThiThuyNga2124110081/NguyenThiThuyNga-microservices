import { useEffect, useState } from "react";
import { ClipboardList, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { doctorService } from "../../services/doctorService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const emptyForm = {
  name: "",
  specialty: "",
  price: "",
  durationMinutes: 30,
  description: "",
  isActive: true
};

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [specialties, setSpecialties] = useState([]);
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
      const [srvData, specData] = await Promise.all([
        medicalServiceApi.getAll(),
        doctorService.getSpecialties()
      ]);
      setServices(srvData);
      setSpecialties(specData);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách dịch vụ khám.").message);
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
      ...form,
      price: form.price ? Number(form.price) : null,
      durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : null
    };

    try {
      if (editingId) {
        await medicalServiceApi.update(editingId, payload);
        setSuccessMsg("Cập nhật dịch vụ khám thành công!");
      } else {
        await medicalServiceApi.create(payload);
        setSuccessMsg("Thêm dịch vụ khám mới thành công!");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu dịch vụ khám.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleEdit = (srv) => {
    setEditingId(srv.id);
    setForm({
      name: srv.name || "",
      specialty: srv.specialty || "",
      price: srv.price ?? "",
      durationMinutes: srv.durationMinutes ?? 30,
      description: srv.description || "",
      isActive: Boolean(srv.isActive)
    });
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await medicalServiceApi.remove(deleteTargetId);
      setSuccessMsg(`Đã xóa dịch vụ #${deleteTargetId}.`);
      setDeleteTargetId(null);
      await loadAll();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa dịch vụ khám.").message);
    }
  };

  const filteredServices = services.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return s.name?.toLowerCase().includes(q) || s.specialty?.toLowerCase().includes(q);
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Dịch vụ Y tế</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Cập nhật bảng giá, thời lượng dự kiến và chuyên khoa của các dịch vụ khám bệnh &amp; xét nghiệm.
        </p>
      </div>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <ClipboardList size={18} color="#2563EB" />
          <h3 style={{ fontSize: "1.06rem", color: "#142B50" }}>
            {editingId ? `Cập nhật Dịch vụ #${editingId}` : "Thêm Dịch vụ Y tế mới"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Tên dịch vụ khám *</label>
              <input
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Siêu âm tim Doppler"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Chuyên khoa *</label>
              <input
                list="service-specialty-list"
                className="form-control"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="Khoa Tim Mạch"
              />
              <datalist id="service-specialty-list">
                {specialties.map((sp) => (
                  <option key={sp.id} value={sp.name} />
                ))}
              </datalist>
            </div>
            <div className="form-group">
              <label className="form-label">Giá dịch vụ (VNĐ) *</label>
              <input
                type="number"
                className="form-control"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Thời lượng (phút) *</label>
              <input
                type="number"
                min={5}
                className="form-control"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Trạng thái</label>
              <select
                className="form-control"
                value={String(form.isActive)}
                onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
              >
                <option value="true">Đang cung cấp</option>
                <option value="false">Ngừng áp dụng</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Mô tả chi tiết</label>
              <input
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm dịch vụ"}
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
                Hủy chỉnh sửa
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
          <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>
            Danh sách Dịch vụ Y tế ({filteredServices.length})
          </h3>
          <div className="admin-search-box" style={{ minWidth: 260 }}>
            <Search size={16} color="#64748B" />
            <input
              placeholder="Tìm tên dịch vụ, chuyên khoa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : filteredServices.length === 0 ? (
          <EmptyState title="Không tìm thấy dịch vụ phù hợp" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên dịch vụ</th>
                  <th>Chuyên khoa</th>
                  <th>Giá</th>
                  <th>Thời lượng</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 700, color: "#142B50" }}>#{s.id}</td>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td><span className="badge badge-primary">{s.specialty}</span></td>
                    <td className="price-text">{formatCurrency(s.price)}</td>
                    <td>{s.durationMinutes} phút</td>
                    <td>
                      <span className={`badge ${s.isActive ? "badge-success" : "badge-muted"}`}>
                        {s.isActive ? "Hoạt động" : "Tạm ngưng"}
                      </span>
                    </td>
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
        title="Xác nhận xóa dịch vụ"
        message={`Bạn có chắc muốn xóa dịch vụ khám #${deleteTargetId}?`}
        confirmText="Xóa dịch vụ"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
