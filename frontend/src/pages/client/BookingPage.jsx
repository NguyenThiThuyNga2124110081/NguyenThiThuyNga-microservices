import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { patientService } from "../../services/patientService";
import { doctorService } from "../../services/doctorService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { appointmentService } from "../../services/appointmentService";
import ServiceCard from "../../components/ServiceCard";
import AppointmentSummary from "../../components/AppointmentSummary";

function getDefaultFutureDateTime() {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function BookingPage({ selectedServices, setSelectedServices }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [medicalServices, setMedicalServices] = useState([]);

  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState(searchParams.get("doctorId") || "");
  const [selectedScheduleId, setSelectedScheduleId] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("");
  const [appointmentDateTime, setAppointmentDateTime] = useState(getDefaultFutureDateTime());
  const [reason, setReason] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [newPatient, setNewPatient] = useState({
    fullName: "",
    dateOfBirth: "",
    gender: "Nam",
    identityCardNumber: "",
    phoneNumber: "",
    email: ""
  });

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [pData, dData, sData] = await Promise.all([
          patientService.getAll(),
          doctorService.getAll(),
          medicalServiceApi.getAll()
        ]);
        setPatients(pData);
        setDoctors(dData);
        setMedicalServices(sData);

        if (pData.length > 0) {
          setSelectedPatientId(String(pData[0].id));
        }
        if (!searchParams.get("doctorId") && dData.length > 0) {
          setSelectedDoctorId(String(dData[0].id));
        }
      } catch (err) {
        setErrorMessage("Không thể kết nối đầy đủ đến các Microservices backend (8081, 8082, 8083).");
      }
    }
    loadInitialData();
  }, [searchParams]);

  useEffect(() => {
    async function loadSchedules() {
      if (!selectedDoctorId) {
        setSchedules([]);
        setSelectedScheduleId("");
        return;
      }
      try {
        const sch = await doctorService.getSchedulesByDoctor(selectedDoctorId);
        setSchedules(sch);
        const available = sch.find((item) => item.status === "AVAILABLE");
        setSelectedScheduleId(available ? String(available.id) : "");
      } catch {
        setSchedules([]);
      }
    }
    loadSchedules();
  }, [selectedDoctorId]);

  const selectedDoctor = doctors.find((d) => String(d.id) === String(selectedDoctorId)) || null;
  const selectedSchedule = schedules.find((s) => String(s.id) === String(selectedScheduleId)) || null;

  const specialties = [...new Set(medicalServices.map((s) => s.specialty))];
  const filteredServices = specialtyFilter
    ? medicalServices.filter((s) => s.specialty === specialtyFilter)
    : medicalServices;

  const handleAddService = (service, quantity, symptoms) => {
    setSelectedServices((prev) => {
      const existing = prev.find((item) => item.id === service.id);
      if (existing) {
        return prev.map((item) =>
          item.id === service.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                symptoms: symptoms || item.symptoms
              }
            : item
        );
      }
      return [...prev, { ...service, quantity, symptoms }];
    });
  };

  const handleUpdateQuantity = (id, newQty) => {
    setSelectedServices((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: newQty } : item))
    );
  };

  const handleRemoveService = (id) => {
    setSelectedServices((prev) => prev.filter((item) => item.id !== id));
  };

  async function handleQuickRegisterPatient() {
    setErrorMessage("");
    setFieldErrors({});
    try {
      const created = await patientService.create(newPatient);
      setPatients((prev) => [...prev, created]);
      setSelectedPatientId(String(created.id));
      setShowNewPatient(false);
      setNewPatient({ fullName: "", dateOfBirth: "", gender: "Nam", identityCardNumber: "", phoneNumber: "", email: "" });
    } catch (error) {
      const data = error.response?.data;
      setErrorMessage(data?.message || "Không thể đăng ký hồ sơ bệnh nhân mới.");
      if (data?.errors) setFieldErrors(data.errors);
    }
  }

  async function handleCreateAppointment() {
    setErrorMessage("");
    setFieldErrors({});

    if (!selectedPatientId) {
      setErrorMessage("Vui lòng chọn bệnh nhân!");
      return;
    }
    if (!selectedDoctorId) {
      setErrorMessage("Vui lòng chọn bác sĩ khám!");
      return;
    }
    if (selectedServices.length === 0) {
      setErrorMessage("Vui lòng chọn ít nhất một dịch vụ khám!");
      return;
    }

    const formattedDateTime =
      appointmentDateTime.length === 16 ? `${appointmentDateTime}:00` : appointmentDateTime;

    const payload = {
      patientId: Number(selectedPatientId),
      doctorId: Number(selectedDoctorId),
      doctorScheduleId: selectedScheduleId ? Number(selectedScheduleId) : null,
      appointmentDateTime: formattedDateTime,
      reason: reason.trim() || "Khám bệnh theo lịch hẹn",
      items: selectedServices.map((item) => ({
        medicalServiceId: item.id,
        quantity: Number(item.quantity),
        symptoms: item.symptoms || ""
      }))
    };

    try {
      setLoading(true);
      const result = await appointmentService.create(payload);
      setSelectedServices([]);
      navigate("/booking-success", { state: { appointment: result } });
    } catch (error) {
      const data = error.response?.data;
      setErrorMessage(data?.message || "Không thể tạo lịch khám! Vui lòng kiểm tra lại dữ liệu.");
      if (data?.errors) {
        setFieldErrors(data.errors);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="section-title">Đăng ký Lịch khám &amp; Dịch vụ (Liên Microservices)</h1>

      {errorMessage && (
        <div className="alert alert-error">
          <strong>{errorMessage}</strong>
          {Object.keys(fieldErrors).length > 0 && (
            <ul style={{ marginTop: 6, paddingLeft: 18 }}>
              {Object.entries(fieldErrors).map(([field, msg]) => (
                <li key={field}>{msg}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="booking-layout">
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: 14 }}>1. Thông tin Bệnh nhân &amp; Bác sĩ</h3>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Chọn bệnh nhân *</span>
                  <button
                    type="button"
                    onClick={() => setShowNewPatient(!showNewPatient)}
                    style={{ background: "none", border: "none", color: "#0f766e", cursor: "pointer", fontWeight: 600 }}
                  >
                    {showNewPatient ? "Đóng form mới" : "+ Bệnh nhân mới"}
                  </button>
                </label>
                <select
                  className="form-control"
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                >
                  <option value="">-- Chọn bệnh nhân --</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.id} - {p.fullName} ({p.phoneNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Chọn bác sĩ chuyên khoa *</label>
                <select
                  className="form-control"
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                >
                  <option value="">-- Chọn bác sĩ --</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName} - {d.specialty} ({Number(d.consultationFee).toLocaleString("vi-VN")} đ)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Chọn ca trực / Lịch khám</label>
                <select
                  className="form-control"
                  value={selectedScheduleId}
                  onChange={(e) => setSelectedScheduleId(e.target.value)}
                >
                  <option value="">-- Không chọn ca trực cố định --</option>
                  {schedules.map((s) => (
                    <option key={s.id} value={s.id} disabled={s.status !== "AVAILABLE"}>
                      {s.workDate} | Ca {s.shift} ({s.startTime}-{s.endTime}) | {s.bookedPatients}/{s.maxPatients} ({s.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Thời gian khám mong muốn *</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  value={appointmentDateTime}
                  onChange={(e) => setAppointmentDateTime(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Lý do khám / Ghi chú</label>
              <input
                type="text"
                className="form-control"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ví dụ: Khám tim mạch định kỳ, đau đầu, kiểm tra sức khỏe..."
              />
            </div>

            {showNewPatient && (
              <div style={{ marginTop: 16, padding: 14, background: "#f8fafc", borderRadius: 8, border: "1px solid #cbd5e1" }}>
                <h4 style={{ marginBottom: 10 }}>Đăng ký nhanh Hồ sơ Bệnh nhân mới</h4>
                <div className="grid-3">
                  <input type="text" className="form-control" placeholder="Họ tên *" value={newPatient.fullName} onChange={(e) => setNewPatient({ ...newPatient, fullName: e.target.value })} />
                  <input type="date" className="form-control" value={newPatient.dateOfBirth} onChange={(e) => setNewPatient({ ...newPatient, dateOfBirth: e.target.value })} />
                  <select className="form-control" value={newPatient.gender} onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                  <input type="text" className="form-control" placeholder="CCCD (9-12 số) *" value={newPatient.identityCardNumber} onChange={(e) => setNewPatient({ ...newPatient, identityCardNumber: e.target.value })} />
                  <input type="text" className="form-control" placeholder="Số điện thoại *" value={newPatient.phoneNumber} onChange={(e) => setNewPatient({ ...newPatient, phoneNumber: e.target.value })} />
                  <input type="email" className="form-control" placeholder="Email" value={newPatient.email} onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })} />
                </div>
                <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: 10 }} onClick={handleQuickRegisterPatient}>
                  Lưu &amp; Chọn bệnh nhân này
                </button>
              </div>
            )}
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
              <h3 style={{ fontSize: "1.1rem" }}>2. Chọn Dịch vụ Khám &amp; Cận lâm sàng</h3>
              <select
                className="form-control"
                style={{ width: 220 }}
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
              >
                <option value="">Tất cả chuyên khoa</option>
                {specialties.map((sp) => (
                  <option key={sp} value={sp}>{sp}</option>
                ))}
              </select>
            </div>

            <div className="grid-2">
              {filteredServices.map((srv) => (
                <ServiceCard key={srv.id} service={srv} onAdd={handleAddService} />
              ))}
            </div>
          </div>
        </div>

        <AppointmentSummary
          selectedDoctor={selectedDoctor}
          selectedSchedule={selectedSchedule}
          selectedServices={selectedServices}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveService={handleRemoveService}
          onSubmit={handleCreateAppointment}
          loading={loading}
        />
      </div>
    </div>
  );
}
