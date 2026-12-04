import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Stethoscope, Trash2 } from "lucide-react";
import { doctorService } from "../../services/doctorService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency } from "../../utils/formatters";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const emptyForm = {
  fullName: "",
  specialty: "",
  phoneNumber: "",
  email: "",
  consultationFee: "250000",
  isActive: true
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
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
      const [docData, specData] = await Promise.all([
        doctorService.getAll(),
        doctorService.getSpecialties()
      ]);
      setDoctors(docData);
      setSpecialties(specData);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách bác sĩ.").message);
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
      consultationFee: form.consultationFee ? Number(form.consultationFee) : null
    };

    try {
      if (editingId) {
        await doctorService.update(editingId, payload);
        setSuccessMsg("Cập nhật thông tin bác sĩ thành công!");
      } else {
        await doctorService.create(payload);
        setSuccessMsg("Thêm bác sĩ mới thành công!");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu thông tin bác sĩ.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleEdit = (doc) => {
    setEditingId(doc.id);
    setForm({
      fullName: doc.fullName || "",
      specialty: doc.specialty || "",
      phoneNumber: doc.phoneNumber || "",
      email: doc.email || "",
      consultationFee: doc.consultationFee ?? "",
      isActive: Boolean(doc.isActive)
    });
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setErrorMessage("");
    setSuccessMsg("");
    try {
      await doctorService.remove(deleteTargetId);
      setSuccessMsg(`Đã xóa bác sĩ #${deleteTargetId}.`);
      setDeleteTargetId(null);
      await loadAll();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa bác sĩ.").message);
    }
  };

  const filteredDoctors = doctors.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.fullName?.toLowerCase().includes(q) ||
      d.specialty?.toLowerCase().includes(q) ||
      d.phoneNumber?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Bác sĩ</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Quản lý hồ sơ chuyên môn, chuyên khoa phụ trách và phí khám của đội ngũ bác sĩ.
        </p>
      </div>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <Stethoscope size={18} color="#2563EB" />
          <h3 style={{ fontSize: "1.06rem", color: "#142B50" }}>
            {editingId ? `Cập nhật Bác sĩ #${editingId}` : "Thêm Bác sĩ mới"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Họ và tên bác sĩ *</label>
              <input
                className="form-control"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="BS. Nguyễn Minh Tâm"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Chuyên khoa *</label>
              <input
                list="specialty-options"
                className="form-control"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="Khoa Tim Mạch"
              />
              <datalist id="specialty-options">
                {specialties.map((sp) => (
                  <option key={sp.id} value={sp.name} />
                ))}
              </datalist>
            </div>
            <div className="form-group">
              <label className="form-label">Phí khám (VNĐ) *</label>
              <input
                type="number"
                className="form-control"
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại</label>
              <input
                className="form-control"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Trạng thái làm việc</label>
              <select
                className="form-control"
                value={String(form.isActive)}
                onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
              >
                <option value="true">Đang làm việc</option>
                <option value="false">Tạm nghỉ</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm bác sĩ"}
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
            Danh sách Bác sĩ ({filteredDoctors.length})
          </h3>
          <div className="admin-search-box" style={{ minWidth: 260 }}>
            <Search size={16} color="#64748B" />
            <input
              placeholder="Tìm tên bác sĩ, chuyên khoa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : filteredDoctors.length === 0 ? (
          <EmptyState title="Không tìm thấy bác sĩ phù hợp" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Họ tên</th>
                  <th>Chuyên khoa</th>
                  <th>SĐT</th>
                  <th>Email</th>
                  <th>Phí khám</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredDoctors.map((d) => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 700, color: "#142B50" }}>#{d.id}</td>
                    <td style={{ fontWeight: 600 }}>{d.fullName}</td>
                    <td><span className="badge badge-primary">{d.specialty}</span></td>
                    <td>{d.phoneNumber || "—"}</td>
                    <td>{d.email || "—"}</td>
                    <td className="price-text">{formatCurrency(d.consultationFee)}</td>
                    <td>
                      <span className={`badge ${d.isActive ? "badge-success" : "badge-muted"}`}>
                        {d.isActive ? "Đang làm việc" : "Tạm nghỉ"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" className="btn btn-pastel btn-sm" onClick={() => handleEdit(d)}>
                          <Pencil size={14} /> Sửa
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTargetId(d.id)}>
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
        title="Xác nhận xóa bác sĩ"
        message={`Bạn có chắc muốn xóa hồ sơ bác sĩ #${deleteTargetId}?`}
        confirmText="Xóa bác sĩ"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
