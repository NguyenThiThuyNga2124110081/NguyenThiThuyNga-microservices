import { useEffect, useState } from "react";
import { Contact, MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { patientService } from "../../services/patientService";
import { extractApiError } from "../../utils/errorHelper";
import ErrorAlert from "../../components/ErrorAlert";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";

const emptyContact = {
  patientId: "",
  contactName: "",
  relationship: "Người thân",
  phoneNumber: "",
  email: "",
  isEmergency: true
};

const emptyAddress = {
  patientId: "",
  addressLine: "",
  ward: "",
  district: "",
  city: "",
  isDefault: true
};

export default function PatientContactsPage() {
  const [tab, setTab] = useState("contacts"); // contacts | addresses
  const [patients, setPatients] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [search, setSearch] = useState("");
  const [contactForm, setContactForm] = useState(emptyContact);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  async function loadAll() {
    setLoading(true);
    try {
      const [pList, cList, aList] = await Promise.all([
        patientService.getAll(),
        patientService.getAllContacts(),
        patientService.getAllAddresses()
      ]);
      setPatients(pList);
      setContacts(cList);
      setAddresses(aList);
      if (pList.length > 0) {
        const defaultPid = String(pList[0].id);
        setContactForm((prev) => (prev.patientId ? prev : { ...prev, patientId: defaultPid }));
        setAddressForm((prev) => (prev.patientId ? prev : { ...prev, patientId: defaultPid }));
      }
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách liên hệ & địa chỉ bệnh nhân.").message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const patientMap = Object.fromEntries(patients.map((p) => [p.id, p.fullName]));

  const handleSubmitContact = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    const payload = { ...contactForm, patientId: Number(contactForm.patientId) };
    try {
      if (editingId) {
        await patientService.updateContact(editingId, payload);
        setSuccessMsg("Cập nhật người liên hệ thành công!");
      } else {
        await patientService.createContact(payload);
        setSuccessMsg("Thêm người liên hệ thành công!");
      }
      setEditingId(null);
      setContactForm({ ...emptyContact, patientId: patients[0] ? String(patients[0].id) : "" });
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu thông tin liên hệ.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleSubmitAddress = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setSuccessMsg("");
    const payload = { ...addressForm, patientId: Number(addressForm.patientId) };
    try {
      if (editingId) {
        await patientService.updateAddress(editingId, payload);
        setSuccessMsg("Cập nhật địa chỉ thành công!");
      } else {
        await patientService.createAddress(payload);
        setSuccessMsg("Thêm địa chỉ thành công!");
      }
      setEditingId(null);
      setAddressForm({ ...emptyAddress, patientId: patients[0] ? String(patients[0].id) : "" });
      await loadAll();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu địa chỉ bệnh nhân.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === "contacts") {
        await patientService.deleteContact(deleteTarget.id);
        setSuccessMsg(`Đã xóa người liên hệ #${deleteTarget.id}.`);
      } else {
        await patientService.deleteAddress(deleteTarget.id);
        setSuccessMsg(`Đã xóa địa chỉ #${deleteTarget.id}.`);
      }
      setDeleteTarget(null);
      await loadAll();
    } catch (err) {
      setDeleteTarget(null);
      setErrorMessage(extractApiError(err, "Không thể xóa bản ghi.").message);
    }
  };

  const q = search.trim().toLowerCase();
  const filteredContacts = contacts.filter((c) => {
    if (!q) return true;
    return (
      c.contactName?.toLowerCase().includes(q) ||
      c.phoneNumber?.toLowerCase().includes(q) ||
      (patientMap[c.patientId] || "").toLowerCase().includes(q)
    );
  });

  const filteredAddresses = addresses.filter((a) => {
    if (!q) return true;
    return (
      a.addressLine?.toLowerCase().includes(q) ||
      a.city?.toLowerCase().includes(q) ||
      (patientMap[a.patientId] || "").toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 className="section-title" style={{ marginBottom: 4 }}>Quản lý Liên hệ &amp; Địa chỉ Bệnh nhân</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Cập nhật người liên hệ khẩn cấp và địa chỉ cư trú gắn với từng hồ sơ bệnh nhân.
        </p>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
        <button
          type="button"
          className={`btn ${tab === "contacts" ? "btn-primary" : "btn-outline"}`}
          onClick={() => {
            setTab("contacts");
            setEditingId(null);
            setFieldErrors({});
          }}
        >
          <Contact size={16} /> Người liên hệ ({contacts.length})
        </button>
        <button
          type="button"
          className={`btn ${tab === "addresses" ? "btn-primary" : "btn-outline"}`}
          onClick={() => {
            setTab("addresses");
            setEditingId(null);
            setFieldErrors({});
          }}
        >
          <MapPin size={16} /> Địa chỉ bệnh nhân ({addresses.length})
        </button>
      </div>

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {tab === "contacts" ? (
        <>
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 14 }}>
              {editingId ? `Cập nhật Liên hệ #${editingId}` : "Thêm Người liên hệ khẩn cấp"}
            </h3>
            <form onSubmit={handleSubmitContact}>
              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label">Bệnh nhân *</label>
                  <select
                    className="form-control"
                    value={contactForm.patientId}
                    onChange={(e) => setContactForm({ ...contactForm, patientId: e.target.value })}
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>#{p.id} - {p.fullName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Họ tên người liên hệ *</label>
                  <input
                    className="form-control"
                    value={contactForm.contactName}
                    onChange={(e) => setContactForm({ ...contactForm, contactName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Mối quan hệ *</label>
                  <input
                    className="form-control"
                    value={contactForm.relationship}
                    onChange={(e) => setContactForm({ ...contactForm, relationship: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Số điện thoại *</label>
                  <input
                    className="form-control"
                    value={contactForm.phoneNumber}
                    onChange={(e) => setContactForm({ ...contactForm, phoneNumber: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Liên hệ khẩn cấp</label>
                  <select
                    className="form-control"
                    value={String(contactForm.isEmergency)}
                    onChange={(e) => setContactForm({ ...contactForm, isEmergency: e.target.value === "true" })}
                  >
                    <option value="true">Có (Ưu tiên)</option>
                    <option value="false">Không</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn btn-primary">
                  <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm người liên hệ"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditingId(null);
                      setContactForm({ ...emptyContact, patientId: patients[0] ? String(patients[0].id) : "" });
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
              <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>Danh sách Người liên hệ ({filteredContacts.length})</h3>
              <div className="admin-search-box">
                <Search size={16} color="#64748B" />
                <input placeholder="Tìm tên bệnh nhân, người liên hệ, SĐT..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>

            {loading ? <LoadingSpinner /> : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Bệnh nhân</th>
                      <th>Người liên hệ</th>
                      <th>Quan hệ</th>
                      <th>SĐT</th>
                      <th>Khẩn cấp</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContacts.map((c) => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 700 }}>#{c.id}</td>
                        <td>{patientMap[c.patientId] || `BN #${c.patientId}`}</td>
                        <td style={{ fontWeight: 600 }}>{c.contactName}</td>
                        <td>{c.relationship}</td>
                        <td>{c.phoneNumber}</td>
                        <td>
                          <span className={`badge ${c.isEmergency ? "badge-danger" : "badge-muted"}`}>
                            {c.isEmergency ? "Khẩn cấp" : "Thường"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-pastel btn-sm"
                              onClick={() => {
                                setEditingId(c.id);
                                setContactForm({
                                  patientId: String(c.patientId),
                                  contactName: c.contactName || "",
                                  relationship: c.relationship || "",
                                  phoneNumber: c.phoneNumber || "",
                                  email: c.email || "",
                                  isEmergency: Boolean(c.isEmergency)
                                });
                              }}
                            >
                              <Pencil size={14} /> Sửa
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setDeleteTarget({ type: "contacts", id: c.id })}
                            >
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
        </>
      ) : (
        <>
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 14 }}>
              {editingId ? `Cập nhật Địa chỉ #${editingId}` : "Thêm Địa chỉ bệnh nhân"}
            </h3>
            <form onSubmit={handleSubmitAddress}>
              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label">Bệnh nhân *</label>
                  <select
                    className="form-control"
                    value={addressForm.patientId}
                    onChange={(e) => setAddressForm({ ...addressForm, patientId: e.target.value })}
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>#{p.id} - {p.fullName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Số nhà / Đường *</label>
                  <input
                    className="form-control"
                    value={addressForm.addressLine}
                    onChange={(e) => setAddressForm({ ...addressForm, addressLine: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phường / Xã *</label>
                  <input
                    className="form-control"
                    value={addressForm.ward}
                    onChange={(e) => setAddressForm({ ...addressForm, ward: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Quận / Huyện *</label>
                  <input
                    className="form-control"
                    value={addressForm.district}
                    onChange={(e) => setAddressForm({ ...addressForm, district: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tỉnh / Thành phố *</label>
                  <input
                    className="form-control"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Địa chỉ mặc định</label>
                  <select
                    className="form-control"
                    value={String(addressForm.isDefault)}
                    onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.value === "true" })}
                  >
                    <option value="true">Mặc định</option>
                    <option value="false">Phụ</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn btn-primary">
                  <Plus size={16} /> {editingId ? "Lưu cập nhật" : "Thêm địa chỉ"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditingId(null);
                      setAddressForm({ ...emptyAddress, patientId: patients[0] ? String(patients[0].id) : "" });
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
              <h3 style={{ fontSize: "1.05rem", color: "#142B50" }}>Danh sách Địa chỉ ({filteredAddresses.length})</h3>
              <div className="admin-search-box">
                <Search size={16} color="#64748B" />
                <input placeholder="Tìm tên bệnh nhân, đường, thành phố..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>

            {loading ? <LoadingSpinner /> : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Bệnh nhân</th>
                      <th>Địa chỉ chi tiết</th>
                      <th>Thành phố</th>
                      <th>Mặc định</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAddresses.map((a) => (
                      <tr key={a.id}>
                        <td style={{ fontWeight: 700 }}>#{a.id}</td>
                        <td>{patientMap[a.patientId] || `BN #${a.patientId}`}</td>
                        <td>{a.addressLine}, {a.ward}, {a.district}</td>
                        <td>{a.city}</td>
                        <td>
                          <span className={`badge ${a.isDefault ? "badge-primary" : "badge-muted"}`}>
                            {a.isDefault ? "Mặc định" : "Phụ"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-pastel btn-sm"
                              onClick={() => {
                                setEditingId(a.id);
                                setAddressForm({
                                  patientId: String(a.patientId),
                                  addressLine: a.addressLine || "",
                                  ward: a.ward || "",
                                  district: a.district || "",
                                  city: a.city || "",
                                  isDefault: Boolean(a.isDefault)
                                });
                              }}
                            >
                              <Pencil size={14} /> Sửa
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setDeleteTarget({ type: "addresses", id: a.id })}
                            >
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
        </>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xác nhận xóa"
        message={`Bạn có chắc muốn xóa bản ghi #${deleteTarget?.id}?`}
        confirmText="Xóa"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
