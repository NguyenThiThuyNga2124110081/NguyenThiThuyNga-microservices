import { useEffect, useState } from "react";
import { Lock, Pencil, Plus, Search, Trash2, Unlock, UserCheck } from "lucide-react";
import { doctorService } from "../../services/doctorService";
import { extractApiError } from "../../utils/errorHelper";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";
import Pagination from "../../components/Pagination";

const emptyForm = {
  employeeCode: "",
  fullName: "",
  role: "RECEPTIONIST",
  department: "",
  phoneNumber: "",
  email: "",
  username: "",
  accountStatus: "ACTIVE"
};

const ROLE_LABELS = {
  ADMIN: "Quản trị viên",
  DOCTOR: "Bác sĩ",
  PHARMACIST: "Dược sĩ",
  RECEPTIONIST: "Tiếp tân",
  CASHIER: "Thu ngân"
};

export default function EmployeesAdminPage() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [loading, setLoading] = useState(true);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadEmployees() {
    setLoading(true);
    try {
      const list = await doctorService.getEmployees(roleFilter);
      setEmployees(list);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách nhân viên.").message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, [roleFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    try {
      if (editingId) {
        await doctorService.updateEmployee(editingId, form);
        setSuccessMsg("Cập nhật thông tin nhân viên thành công!");
      } else {
        await doctorService.createEmployee(form);
        setSuccessMsg("Thêm nhân viên mới thành công!");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadEmployees();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu thông tin nhân viên.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleEdit = (emp) => {
    setEditingId(emp.id);
    setForm({
      employeeCode: emp.employeeCode || "",
      fullName: emp.fullName || "",
      role: emp.role || "RECEPTIONIST",
      department: emp.department || "",
      phoneNumber: emp.phoneNumber || "",
      email: emp.email || "",
      username: emp.username || "",
      accountStatus: emp.accountStatus || "ACTIVE"
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleLock = async (id) => {
    setErrorMessage("");
    setSuccessMsg("");
    try {
      const updated = await doctorService.toggleLockEmployee(id);
      setSuccessMsg(`Đã chuyển trạng thái tài khoản ${updated.username} thành ${updated.accountStatus === "LOCKED" ? "Đã khóa" : "Đang hoạt động"}.`);
      await loadEmployees();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể cập nhật trạng thái tài khoản.").message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await doctorService.deleteEmployee(deleteTargetId);
      setSuccessMsg(`Đã xóa nhân viên #${deleteTargetId}.`);
      setDeleteTargetId(null);
      await loadEmployees();
    } catch (err) {
      setDeleteTargetId(null);
      setErrorMessage(extractApiError(err, "Không thể xóa nhân viên.").message);
    }
  };

  const filtered = employees.filter((e) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (e.fullName || "").toLowerCase().includes(q) ||
      (e.employeeCode || "").toLowerCase().includes(q) ||
      (e.username || "").toLowerCase().includes(q) ||
      (e.department || "").toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 18 }}>
        <div>
          <h2 style={{ fontSize: "1.45rem", color: "#142B50" }}>Quản lý Nhân viên &amp; Chức vụ</h2>
          <p style={{ color: "#64748B", fontSize: "0.9rem" }}>
            Quản lý hồ sơ nhân sự phòng khám, chức vụ nghiệp vụ và trạng thái tài khoản làm việc
          </p>
        </div>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
          <Plus size={18} color="#2563EB" /> {editingId ? `Cập nhật nhân viên #${editingId}` : "Thêm nhân viên mới"}
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Mã nhân viên *</label>
              <input value={form.employeeCode} onChange={(e) => setForm({ ...form, employeeCode: e.target.value })} placeholder="VD: NV-008" required />
            </div>
            <div className="form-group">
              <label>Họ và tên *</label>
              <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Nguyễn Văn A" required />
            </div>
            <div className="form-group">
              <label>Chức vụ nghiệp vụ *</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="ADMIN">Quản trị viên (ADMIN)</option>
                <option value="DOCTOR">Bác sĩ (DOCTOR)</option>
                <option value="PHARMACIST">Dược sĩ (PHARMACIST)</option>
                <option value="RECEPTIONIST">Tiếp tân (RECEPTIONIST)</option>
                <option value="CASHIER">Thu ngân (CASHIER)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Bộ phận / Khoa</label>
              <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Quầy Thuốc MediCare" />
            </div>
            <div className="form-group">
              <label>Tên tài khoản *</label>
              <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="nv_a" required />
            </div>
            <div className="form-group">
              <label>Số điện thoại</label>
              <input value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} placeholder="0901234567" />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@medicare.vn" />
            </div>
            <div className="form-group">
              <label>Trạng thái làm việc</label>
              <select value={form.accountStatus} onChange={(e) => setForm({ ...form, accountStatus: e.target.value })}>
                <option value="ACTIVE">Đang hoạt động</option>
                <option value="LOCKED">Đã khóa</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary btn-sm">
              <UserCheck size={16} /> {editingId ? "Lưu cập nhật" : "Thêm nhân viên"}
            </button>
            {editingId && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
                Hủy chỉnh sửa
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 10, flex: 1, minWidth: 260 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Search size={16} color="#64748B" style={{ position: "absolute", left: 12, top: 11 }} />
              <input
                style={{ width: "100%", paddingLeft: 36 }}
                placeholder="Tìm theo mã NV, họ tên, username, bộ phận..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <select style={{ width: 200 }} value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
              <option value="">Tất cả chức vụ</option>
              <option value="ADMIN">Quản trị viên</option>
              <option value="DOCTOR">Bác sĩ</option>
              <option value="PHARMACIST">Dược sĩ</option>
              <option value="RECEPTIONIST">Tiếp tân</option>
              <option value="CASHIER">Thu ngân</option>
            </select>
          </div>
          <span className="badge badge-primary">{filtered.length} nhân viên</span>
        </div>

        {loading ? (
          <LoadingSpinner text="Đang tải danh sách nhân viên..." />
        ) : paged.length === 0 ? (
          <EmptyState title="Không có nhân viên phù hợp" />
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Mã NV</th>
                  <th>Họ tên</th>
                  <th>Chức vụ</th>
                  <th>Bộ phận</th>
                  <th>Tài khoản &amp; Liên hệ</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((emp) => (
                  <tr key={emp.id}>
                    <td><strong>{emp.employeeCode}</strong></td>
                    <td>{emp.fullName}</td>
                    <td><span className="badge badge-info">{ROLE_LABELS[emp.role] || emp.role}</span></td>
                    <td>{emp.department || "—"}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{emp.username}</div>
                      <div style={{ fontSize: "0.78rem", color: "#64748B" }}>{emp.phoneNumber || emp.email || "—"}</div>
                    </td>
                    <td><StatusBadge status={emp.accountStatus} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(emp)} title="Chỉnh sửa">
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleToggleLock(emp.id)}
                          title={emp.accountStatus === "LOCKED" ? "Mở khóa tài khoản" : "Khóa tài khoản"}
                        >
                          {emp.accountStatus === "LOCKED" ? <Unlock size={14} color="#16A34A" /> : <Lock size={14} color="#D97706" />}
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteTargetId(emp.id)} title="Xóa">
                          <Trash2 size={14} color="#DC2626" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Xác nhận xóa nhân viên"
        message={`Bạn có chắc chắn muốn xóa hồ sơ nhân viên #${deleteTargetId}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
