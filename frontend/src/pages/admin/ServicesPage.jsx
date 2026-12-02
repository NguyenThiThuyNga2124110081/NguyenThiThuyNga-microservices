import { useEffect, useState } from "react";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency } from "../../components/ServiceCard";
import ErrorAlert from "../../components/ErrorAlert";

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
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadServices() {
    try {
      const data = await medicalServiceApi.getAll();
      setServices(data);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách dịch vụ khám.").message);
    }
  }

  useEffect(() => {
    loadServices();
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
      await loadServices();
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
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Xác nhận xóa dịch vụ khám #${id}?`)) return;
    try {
      await medicalServiceApi.remove(id);
      setSuccessMsg(`Đã xóa dịch vụ #${id}.`);
      await loadServices();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể xóa dịch vụ khám.").message);
    }
  };

  return (
    <div>
      <h1 className="section-title">Quản lý Dịch vụ Khám bệnh (Doctor Service - MySQL)</h1>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 14 }}>{editingId ? `Cập nhật Dịch vụ #${editingId}` : "Thêm Dịch vụ Khám mới"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Tên dịch vụ *</label>
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Siêu âm tim Doppler"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Chuyên khoa *</label>
              <input
                type="text"
                className="form-control"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="Khoa Tim Mạch"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Giá dịch vụ (VNĐ) *</label>
              <input
                type="number"
                className="form-control"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="250000"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Thời lượng (phút)</label>
              <input
                type="number"
                className="form-control"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Trạng thái</label>
              <select
                className="form-control"
                value={form.isActive ? "true" : "false"}
                onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
              >
                <option value="true">Đang cung cấp</option>
                <option value="false">Tạm ngừng</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Mô tả</label>
              <input
                type="text"
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Mô tả chi tiết dịch vụ..."
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? "Lưu thay đổi" : "+ Thêm dịch vụ"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setFieldErrors({});
                  setErrorMessage("");
                }}
              >
                Hủy sửa
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card table-wrap">
        <h3 style={{ marginBottom: 14 }}>Danh sách Dịch vụ Khám ({services.length})</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên dịch vụ</th>
              <th>Chuyên khoa</th>
              <th>Đơn giá</th>
              <th>Thời lượng</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id}>
                <td>#{s.id}</td>
                <td><strong>{s.name}</strong></td>
                <td>{s.specialty}</td>
                <td style={{ fontWeight: 600 }}>{formatCurrency(s.price)}</td>
                <td>{s.durationMinutes || 30} phút</td>
                <td>
                  <span className={`badge ${s.isActive ? "badge-success" : "badge-muted"}`}>
                    {s.isActive ? "Hoạt động" : "Tạm ngừng"}
                  </span>
                </td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(s)}>
                    Sửa
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
