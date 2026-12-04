import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  UserCheck,
  UserPlus
} from "lucide-react";
import { patientService } from "../../services/patientService";
import { doctorService } from "../../services/doctorService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { appointmentService } from "../../services/appointmentService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, formatDate } from "../../utils/formatters";
import AppointmentStepper from "../../components/AppointmentStepper";
import ErrorAlert from "../../components/ErrorAlert";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/StatusBadge";
import doctorDefaultImg from "../../assets/images/doctor-default.jpg";

function getDefaultFutureDateTime() {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function BookingPage({ selectedServices, setSelectedServices }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1);
  const [specialties, setSpecialties] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [medicalServices, setMedicalServices] = useState([]);

  const [specialtyFilter, setSpecialtyFilter] = useState(searchParams.get("specialty") || "");
  const [selectedDoctorId, setSelectedDoctorId] = useState(searchParams.get("doctorId") || "");
  const [selectedScheduleId, setSelectedScheduleId] = useState(searchParams.get("scheduleId") || "");
  const [appointmentDateTime, setAppointmentDateTime] = useState(getDefaultFutureDateTime());
  const [reason, setReason] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");

  // Bước 3: Tra cứu hồ sơ hoặc đăng ký bệnh nhân mới (không tải toàn bộ danh sách bệnh nhân)
  const [patientMode, setPatientMode] = useState("lookup"); // lookup | new
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupCccd, setLookupCccd] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [foundPatient, setFoundPatient] = useState(null);
  const [newPatient, setNewPatient] = useState({
    fullName: "",
    dateOfBirth: "",
    gender: "Nam",
    identityCardNumber: "",
    phoneNumber: "",
    email: ""
  });

  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    async function loadInitial() {
      try {
        const [specData, docData, svcData] = await Promise.all([
          doctorService.getSpecialties(),
          doctorService.getAll(),
          medicalServiceApi.getAll()
        ]);
        const activeSpecs = specData.filter((s) => s.isActive !== false);
        const activeDocs = docData.filter((d) => d.isActive !== false);
        setSpecialties(activeSpecs);
        setDoctors(activeDocs);
        setMedicalServices(svcData.filter((s) => s.isActive !== false));

        const urlDocId = searchParams.get("doctorId");
        const urlSpec = searchParams.get("specialty");
        if (urlDocId) {
          const matchedDoc = activeDocs.find((d) => String(d.id) === String(urlDocId));
          if (matchedDoc) {
            setSelectedDoctorId(String(matchedDoc.id));
            setSpecialtyFilter(matchedDoc.specialty || "");
          }
        } else if (urlSpec) {
          const matchedDocs = activeDocs.filter((d) => d.specialty === urlSpec);
          if (matchedDocs.length > 0) {
            setSelectedDoctorId(String(matchedDocs[0].id));
          }
        } else if (activeDocs.length > 0) {
          setSelectedDoctorId(String(activeDocs[0].id));
        }
      } catch (err) {
        setErrorMessage(extractApiError(err, "Không thể tải dữ liệu đặt lịch khám. Vui lòng thử lại.").message);
      } finally {
        setInitialLoading(false);
      }
    }
    loadInitial();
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
        const todayStr = new Date().toISOString().slice(0, 10);
        const usable = sch.filter((item) => !item.workDate || item.workDate >= todayStr);
        setSchedules(usable);

        const urlSchId = searchParams.get("scheduleId");
        const chosen = urlSchId
          ? usable.find((item) => String(item.id) === String(urlSchId) && item.status === "AVAILABLE")
          : usable.find((item) => item.status === "AVAILABLE");

        if (chosen) {
          setSelectedScheduleId(String(chosen.id));
          if (chosen.workDate && chosen.startTime) {
            setAppointmentDateTime(`${chosen.workDate}T${chosen.startTime.slice(0, 5)}`);
          }
        } else {
          setSelectedScheduleId("");
        }
      } catch {
        setSchedules([]);
      }
    }
    loadSchedules();
  }, [selectedDoctorId, searchParams]);

  const filteredDoctors = specialtyFilter
    ? doctors.filter((d) => d.specialty === specialtyFilter)
    : doctors;

  const selectedDoctor = doctors.find((d) => String(d.id) === String(selectedDoctorId)) || null;
  const selectedSchedule = schedules.find((s) => String(s.id) === String(selectedScheduleId)) || null;

  const visibleServices = serviceFilter
    ? medicalServices.filter((s) => s.specialty === serviceFilter)
    : medicalServices;

  const doctorFee = Number(selectedDoctor?.consultationFee || 0);
  const serviceFeeTotal = selectedServices.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
  const grandTotal = doctorFee + serviceFeeTotal;

  const handleToggleService = (svc) => {
    setSelectedServices((prev) => {
      const exists = prev.find((i) => i.id === svc.id);
      if (exists) return prev.filter((i) => i.id !== svc.id);
      return [...prev, { ...svc, quantity: 1, symptoms: "" }];
    });
  };

  const handleServiceQtyChange = (id, qty) => {
    const safeQty = Math.max(1, Number(qty) || 1);
    setSelectedServices((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: safeQty } : i)));
  };

  const handleServiceSymptomChange = (id, symptoms) => {
    setSelectedServices((prev) => prev.map((i) => (i.id === id ? { ...i, symptoms } : i)));
  };

  const handleLookupPatient = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    if (!lookupPhone.trim() && !lookupCccd.trim()) {
      setErrorMessage("Vui lòng nhập Số điện thoại hoặc Số CCCD để tra cứu hồ sơ bệnh nhân.");
      return;
    }
    try {
      setLookupLoading(true);
      const patient = await patientService.lookup({
        phoneNumber: lookupPhone.trim() || undefined,
        identityCardNumber: lookupCccd.trim() || undefined
      });
      setFoundPatient(patient);
    } catch (err) {
      setFoundPatient(null);
      const parsed = extractApiError(err, "Không tìm thấy hồ sơ bệnh nhân phù hợp. Bạn có thể chuyển sang tab Đăng ký bệnh nhân mới.");
      setErrorMessage(parsed.message);
    } finally {
      setLookupLoading(false);
    }
  };

  const handleSelectSchedule = (sch) => {
    setSelectedScheduleId(String(sch.id));
    if (sch.workDate && sch.startTime) {
      setAppointmentDateTime(`${sch.workDate}T${sch.startTime.slice(0, 5)}`);
    }
  };

  const validateAndNextStep = async () => {
    setErrorMessage("");
    setFieldErrors({});

    if (step === 1) {
      if (!selectedDoctorId) {
        setErrorMessage("Vui lòng chọn bác sĩ khám trước khi tiếp tục.");
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!appointmentDateTime) {
        setErrorMessage("Vui lòng chọn ngày và giờ khám mong muốn.");
        return;
      }
      if (new Date(appointmentDateTime) <= new Date()) {
        setErrorMessage("Thời gian khám phải ở trong tương lai.");
        return;
      }
      if (selectedServices.length === 0) {
        setErrorMessage("Vui lòng chọn ít nhất một dịch vụ khám bệnh.");
        return;
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      if (patientMode === "lookup") {
        if (!foundPatient?.id) {
          setErrorMessage("Vui lòng tra cứu và chọn hồ sơ bệnh nhân hoặc đăng ký bệnh nhân mới.");
          return;
        }
        setStep(4);
      } else {
        if (!newPatient.fullName.trim() || !newPatient.dateOfBirth || !newPatient.phoneNumber.trim() || !newPatient.identityCardNumber.trim()) {
          setErrorMessage("Vui lòng điền đầy đủ Họ tên, Ngày sinh, Số điện thoại và Số CCCD.");
          return;
        }
        try {
          setSubmitting(true);
          const created = await patientService.create(newPatient);
          setFoundPatient(created);
          setPatientMode("lookup");
          setStep(4);
        } catch (err) {
          const parsed = extractApiError(err, "Không thể tạo hồ sơ bệnh nhân mới. Vui lòng kiểm tra thông tin.");
          setErrorMessage(parsed.message);
          setFieldErrors(parsed.fieldErrors);
        } finally {
          setSubmitting(false);
        }
      }
    }
  };

  const handleConfirmBooking = async () => {
    if (submitting) return;
    setErrorMessage("");
    setFieldErrors({});

    if (!foundPatient?.id || !selectedDoctorId || selectedServices.length === 0) {
      setErrorMessage("Thông tin đặt lịch chưa đầy đủ. Vui lòng kiểm tra lại các bước.");
      return;
    }

    const formattedDateTime =
      appointmentDateTime.length === 16 ? `${appointmentDateTime}:00` : appointmentDateTime;

    const payload = {
      patientId: Number(foundPatient.id),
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
      setSubmitting(true);
      const result = await appointmentService.create(payload);
      setSelectedServices([]);
      navigate("/booking-success", {
        state: {
          appointment: result,
          patientInfo: foundPatient
        }
      });
    } catch (err) {
      const parsed = extractApiError(err, "Không thể xác nhận lịch khám. Vui lòng kiểm tra lại dữ liệu.");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="container" style={{ paddingTop: 32 }}>
        <LoadingSpinner text="Đang chuẩn bị hệ thống đặt lịch khám..." />
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div style={{ marginBottom: 20 }}>
        <span className="hero-badge" style={{ marginBottom: 8 }}>
          <CalendarCheck size={15} /> Đặt lịch trực tuyến tại MediCare
        </span>
        <h1 className="section-title" style={{ marginBottom: 6 }}>Đặt lịch khám bệnh</h1>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          Hoàn tất 4 bước đơn giản để chọn bác sĩ, khung giờ và dịch vụ phù hợp nhất với bạn.
        </p>
      </div>

      <AppointmentStepper currentStep={step} />

      <ErrorAlert errorMessage={errorMessage} fieldErrors={fieldErrors} />

      <div className="booking-layout">
        {/* Cột nội dung bước hiện tại */}
        <div>
          {step === 1 && (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
                <div>
                  <h2 style={{ fontSize: "1.2rem", color: "#142B50" }}>Bước 1: Chọn Chuyên khoa &amp; Bác sĩ</h2>
                  <p style={{ fontSize: "0.86rem", color: "#64748B" }}>
                    Lọc theo chuyên khoa hoặc chọn trực tiếp bác sĩ bạn mong muốn.
                  </p>
                </div>
                <select
                  className="form-control"
                  style={{ width: 250 }}
                  value={specialtyFilter}
                  onChange={(e) => {
                    const spec = e.target.value;
                    setSpecialtyFilter(spec);
                    const matching = spec ? doctors.filter((d) => d.specialty === spec) : doctors;
                    if (matching.length > 0 && !matching.some((d) => String(d.id) === String(selectedDoctorId))) {
                      setSelectedDoctorId(String(matching[0].id));
                    }
                  }}
                >
                  <option value="">Tất cả chuyên khoa</option>
                  {specialties.map((sp) => (
                    <option key={sp.id} value={sp.name}>{sp.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid-2">
                {filteredDoctors.map((doc) => {
                  const isSelected = String(doc.id) === String(selectedDoctorId);
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDoctorId(String(doc.id))}
                      className="card"
                      style={{
                        cursor: "pointer",
                        padding: 16,
                        borderColor: isSelected ? "#2563EB" : "#E2E8F0",
                        background: isSelected ? "#F0F7FF" : "#FFFFFF",
                        boxShadow: isSelected ? "0 0 0 3px rgba(37,99,235,0.12)" : "none"
                      }}
                    >
                      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                        <img
                          src={doctorDefaultImg}
                          alt={doc.fullName}
                          style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", border: "3px solid #E8F3FF" }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                            <h3 style={{ fontSize: "1rem", color: "#142B50" }}>{doc.fullName}</h3>
                            {isSelected && <CheckCircle2 size={18} color="#2563EB" />}
                          </div>
                          <div style={{ fontSize: "0.82rem", color: "#2563EB", fontWeight: 600, marginBottom: 4 }}>
                            {doc.specialty}
                          </div>
                          <div className="price-text" style={{ fontSize: "0.95rem" }}>
                            {formatCurrency(doc.consultationFee)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div className="card">
                <h2 style={{ fontSize: "1.18rem", color: "#142B50", marginBottom: 6 }}>
                  Bước 2A: Chọn ca trực &amp; Thời gian khám
                </h2>
                <p style={{ fontSize: "0.85rem", color: "#64748B", marginBottom: 16 }}>
                  Chọn ca trực còn trống của bác sĩ <strong>{selectedDoctor?.fullName}</strong> hoặc chọn thời gian mong muốn.
                </p>

                {schedules.length > 0 ? (
                  <div className="grid-2" style={{ marginBottom: 16 }}>
                    {schedules.map((sch) => {
                      const isAvailable = sch.status === "AVAILABLE";
                      const isSelected = String(sch.id) === String(selectedScheduleId);
                      return (
                        <button
                          key={sch.id}
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => handleSelectSchedule(sch)}
                          style={{
                            textAlign: "left",
                            padding: 14,
                            borderRadius: 12,
                            border: isSelected ? "2px solid #2563EB" : "1px solid #E2E8F0",
                            background: !isAvailable ? "#F8FAFC" : isSelected ? "#EFF6FF" : "#FFFFFF",
                            opacity: isAvailable ? 1 : 0.55,
                            cursor: isAvailable ? "pointer" : "not-allowed"
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                            <strong style={{ color: "#142B50", fontSize: "0.92rem" }}>
                              {formatDate(sch.workDate)}
                            </strong>
                            <StatusBadge status={sch.status} />
                          </div>
                          <div style={{ fontSize: "0.84rem", color: "#475569", display: "flex", alignItems: "center", gap: 6 }}>
                            <CalendarClock size={14} color="#2563EB" />
                            <span>
                              {sch.startTime?.slice(0, 5)} – {sch.endTime?.slice(0, 5)} · {sch.roomNumber || "Phòng khám"}
                            </span>
                          </div>
                          <div style={{ fontSize: "0.78rem", color: "#64748B", marginTop: 4 }}>
                            Đã đặt: {sch.bookedCount || 0}/{sch.maxPatients || 0} lượt
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="alert alert-info" style={{ marginBottom: 16 }}>
                    Bác sĩ hiện chưa có ca trực cố định. Bạn có thể chọn ngày giờ khám dự kiến bên dưới.
                  </div>
                )}

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Ngày và giờ khám dự kiến *</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={appointmentDateTime}
                      onChange={(e) => setAppointmentDateTime(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ghi chú / Triệu chứng sơ bộ</label>
                    <input
                      className="form-control"
                      placeholder="Ví dụ: Khám tổng quát, đau đầu nhẹ..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
                  <div>
                    <h2 style={{ fontSize: "1.18rem", color: "#142B50" }}>Bước 2B: Chọn Dịch vụ Y tế</h2>
                    <p style={{ fontSize: "0.85rem", color: "#64748B" }}>
                      Chọn ít nhất 1 dịch vụ để bác sĩ chuẩn bị hồ sơ thăm khám.
                    </p>
                  </div>
                  <select
                    className="form-control"
                    style={{ width: 220 }}
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                  >
                    <option value="">Tất cả nhóm dịch vụ</option>
                    {[...new Set(medicalServices.map((s) => s.specialty))].map((sp) => (
                      <option key={sp} value={sp}>{sp}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {visibleServices.map((svc) => {
                    const picked = selectedServices.find((i) => i.id === svc.id);
                    return (
                      <div
                        key={svc.id}
                        style={{
                          border: picked ? "1.5px solid #2563EB" : "1px solid #E2E8F0",
                          background: picked ? "#F8FBFF" : "#FFFFFF",
                          borderRadius: 12,
                          padding: 14
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                          <div style={{ flex: 1, minWidth: 220 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                              <strong style={{ color: "#142B50" }}>{svc.name}</strong>
                              <span className="badge badge-primary">{svc.specialty}</span>
                            </div>
                            <p style={{ fontSize: "0.84rem", color: "#64748B" }}>
                              {svc.description} · Thời lượng khoảng {svc.durationMinutes || 30} phút
                            </p>
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <span className="price-text">{formatCurrency(svc.price)}</span>
                            <button
                              type="button"
                              className={`btn btn-sm ${picked ? "btn-outline" : "btn-primary"}`}
                              onClick={() => handleToggleService(svc)}
                            >
                              {picked ? (
                                <>
                                  <Trash2 size={14} /> Bỏ chọn
                                </>
                              ) : (
                                <>
                                  <Plus size={14} /> Chọn dịch vụ
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {picked && (
                          <div className="grid-2" style={{ marginTop: 12, paddingTop: 12, borderTop: "1px dashed #CBD5E1" }}>
                            <div>
                              <label className="form-label" style={{ fontSize: "0.8rem" }}>Số lượng / Lượt</label>
                              <input
                                type="number"
                                min={1}
                                max={10}
                                className="form-control"
                                value={picked.quantity}
                                onChange={(e) => handleServiceQtyChange(svc.id, e.target.value)}
                              />
                            </div>
                            <div>
                              <label className="form-label" style={{ fontSize: "0.8rem" }}>Triệu chứng cụ thể (tùy chọn)</label>
                              <input
                                className="form-control"
                                placeholder="Mô tả ngắn triệu chứng..."
                                value={picked.symptoms || ""}
                                onChange={(e) => handleServiceSymptomChange(svc.id, e.target.value)}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="card">
              <h2 style={{ fontSize: "1.2rem", color: "#142B50", marginBottom: 6 }}>
                Bước 3: Thông tin Bệnh nhân
              </h2>
              <p style={{ fontSize: "0.86rem", color: "#64748B", marginBottom: 18 }}>
                Tra cứu hồ sơ của bạn bằng Số điện thoại hoặc CCCD để bảo mật thông tin, hoặc tạo hồ sơ mới nếu lần đầu đến khám.
              </p>

              <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${patientMode === "lookup" ? "btn-primary" : "btn-outline"}`}
                  onClick={() => {
                    setPatientMode("lookup");
                    setErrorMessage("");
                  }}
                >
                  <Search size={15} /> Đã từng khám (Tra cứu hồ sơ)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${patientMode === "new" ? "btn-primary" : "btn-outline"}`}
                  onClick={() => {
                    setPatientMode("new");
                    setErrorMessage("");
                  }}
                >
                  <UserPlus size={15} /> Bệnh nhân mới
                </button>
              </div>

              {patientMode === "lookup" ? (
                <div>
                  <form onSubmit={handleLookupPatient} className="grid-2" style={{ marginBottom: 16, alignItems: "end" }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Số điện thoại đã đăng ký</label>
                      <input
                        className="form-control"
                        placeholder="Ví dụ: 0901234567"
                        value={lookupPhone}
                        onChange={(e) => setLookupPhone(e.target.value)}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Hoặc số CCCD/CMND</label>
                      <div style={{ display: "flex", gap: 8 }}>
                        <input
                          className="form-control"
                          placeholder="Ví dụ: 079200001111"
                          value={lookupCccd}
                          onChange={(e) => setLookupCccd(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary" disabled={lookupLoading}>
                          <Search size={16} /> {lookupLoading ? "Đang tìm..." : "Tra cứu"}
                        </button>
                      </div>
                    </div>
                  </form>

                  {foundPatient && (
                    <div style={{ padding: 16, borderRadius: 12, background: "#F0FDF4", border: "1px solid #BBF7D0", display: "flex", gap: 14, alignItems: "center" }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: "#DCFCE7", color: "#15803D", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <UserCheck size={22} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: "#14532D", fontSize: "1rem" }}>
                          {foundPatient.fullName} (Mã hồ sơ: #{foundPatient.id})
                        </div>
                        <div style={{ fontSize: "0.86rem", color: "#166534" }}>
                          Ngày sinh: {formatDate(foundPatient.dateOfBirth)} · Giới tính: {foundPatient.gender} · SĐT: {foundPatient.phoneNumber}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Họ và tên *</label>
                    <input
                      className="form-control"
                      placeholder="Nguyễn Văn A"
                      value={newPatient.fullName}
                      onChange={(e) => setNewPatient({ ...newPatient, fullName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ngày sinh *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={newPatient.dateOfBirth}
                      onChange={(e) => setNewPatient({ ...newPatient, dateOfBirth: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Giới tính *</label>
                    <select
                      className="form-control"
                      value={newPatient.gender}
                      onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                    >
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Số CCCD (9–12 chữ số) *</label>
                    <input
                      className="form-control"
                      placeholder="079200001234"
                      value={newPatient.identityCardNumber}
                      onChange={(e) => setNewPatient({ ...newPatient, identityCardNumber: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Số điện thoại *</label>
                    <input
                      className="form-control"
                      placeholder="0901234567"
                      value={newPatient.phoneNumber}
                      onChange={(e) => setNewPatient({ ...newPatient, phoneNumber: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email liên hệ</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="email@example.com"
                      value={newPatient.email}
                      onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="form-group" style={{ marginTop: 18, marginBottom: 0 }}>
                <label className="form-label">Lý do khám bệnh</label>
                <textarea
                  rows={2}
                  className="form-control"
                  placeholder="Mô tả nhu cầu khám hoặc tình trạng sức khỏe hiện tại..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="card">
              <h2 style={{ fontSize: "1.2rem", color: "#142B50", marginBottom: 6 }}>
                Bước 4: Kiểm tra &amp; Xác nhận lịch khám
              </h2>
              <p style={{ fontSize: "0.86rem", color: "#64748B", marginBottom: 20 }}>
                Vui lòng kiểm tra kỹ thông tin trước khi hoàn tất đăng ký.
              </p>

              <div className="grid-2" style={{ marginBottom: 20 }}>
                <div style={{ padding: 16, borderRadius: 12, background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: "0.8rem", color: "#64748B", marginBottom: 6 }}>Thông tin bệnh nhân</div>
                  <h4 style={{ color: "#142B50", marginBottom: 4 }}>{foundPatient?.fullName}</h4>
                  <p style={{ fontSize: "0.86rem", color: "#475569" }}>SĐT: {foundPatient?.phoneNumber}</p>
                  <p style={{ fontSize: "0.86rem", color: "#475569" }}>Ngày sinh: {formatDate(foundPatient?.dateOfBirth)}</p>
                </div>

                <div style={{ padding: 16, borderRadius: 12, background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: "0.8rem", color: "#64748B", marginBottom: 6 }}>Bác sĩ &amp; Thời gian</div>
                  <h4 style={{ color: "#142B50", marginBottom: 4 }}>{selectedDoctor?.fullName}</h4>
                  <p style={{ fontSize: "0.86rem", color: "#2563EB", fontWeight: 600 }}>{selectedDoctor?.specialty}</p>
                  <p style={{ fontSize: "0.86rem", color: "#475569" }}>
                    Thời gian: {appointmentDateTime.replace("T", " ")}
                  </p>
                  {selectedSchedule && (
                    <p style={{ fontSize: "0.84rem", color: "#475569" }}>
                      Phòng khám: {selectedSchedule.roomNumber}
                    </p>
                  )}
                </div>
              </div>

              <div className="table-wrap" style={{ marginBottom: 18 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Dịch vụ đã chọn</th>
                      <th>Số lượng</th>
                      <th>Triệu chứng</th>
                      <th>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedServices.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 600 }}>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>{item.symptoms || "—"}</td>
                        <td className="price-text">{formatCurrency(Number(item.price) * Number(item.quantity))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ padding: 16, borderRadius: 12, background: "#EFF6FF", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: "0.85rem", color: "#475569" }}>Lý do khám: {reason || "Khám bệnh theo lịch hẹn"}</div>
                  <div style={{ fontSize: "0.82rem", color: "#64748B" }}>Bao gồm phí khám bác sĩ ({formatCurrency(doctorFee)}) + dịch vụ</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.8rem", color: "#64748B" }}>Tổng chi phí dự kiến</div>
                  <div className="price-text" style={{ fontSize: "1.35rem" }}>{formatCurrency(grandTotal)}</div>
                </div>
              </div>
            </div>
          )}

          {/* Điều hướng các bước */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}>
            <button
              type="button"
              className="btn btn-outline"
              disabled={step === 1 || submitting}
              onClick={() => {
                setErrorMessage("");
                setStep((s) => Math.max(1, s - 1));
              }}
            >
              <ArrowLeft size={16} /> Quay lại
            </button>

            {step < 4 ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={submitting}
                onClick={validateAndNextStep}
              >
                <span>{submitting ? "Đang xử lý..." : "Tiếp tục"}</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-success btn-lg"
                disabled={submitting}
                onClick={handleConfirmBooking}
              >
                <CheckCircle2 size={18} />
                <span>{submitting ? "Đang xác nhận..." : "Xác nhận đặt lịch"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Cột tóm tắt lịch khám dính bên phải */}
        <aside className="card" style={{ position: "sticky", top: 96 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <ClipboardList size={20} color="#2563EB" />
            <h3 style={{ fontSize: "1.06rem", color: "#142B50" }}>Tóm tắt phiếu khám</h3>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: "0.88rem", paddingBottom: 14, borderBottom: "1px solid #E2E8F0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span style={{ color: "#64748B" }}>Bác sĩ:</span>
              <strong style={{ color: "#142B50", textAlign: "right" }}>
                {selectedDoctor ? selectedDoctor.fullName : "Chưa chọn"}
              </strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span style={{ color: "#64748B" }}>Chuyên khoa:</span>
              <span style={{ color: "#2563EB", fontWeight: 600 }}>
                {selectedDoctor?.specialty || "—"}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span style={{ color: "#64748B" }}>Thời gian:</span>
              <span style={{ color: "#142B50", fontWeight: 600 }}>
                {appointmentDateTime ? appointmentDateTime.replace("T", " ") : "—"}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span style={{ color: "#64748B" }}>Bệnh nhân:</span>
              <span style={{ color: "#142B50", fontWeight: 600 }}>
                {foundPatient ? foundPatient.fullName : "Chưa xác định"}
              </span>
            </div>
          </div>

          <div style={{ padding: "14px 0", borderBottom: "1px solid #E2E8F0" }}>
            <div style={{ fontSize: "0.82rem", color: "#64748B", marginBottom: 8 }}>
              Dịch vụ đã chọn ({selectedServices.length})
            </div>
            {selectedServices.length === 0 ? (
              <p style={{ fontSize: "0.84rem", color: "#94A3B8" }}>Chưa có dịch vụ nào được chọn.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {selectedServices.map((s) => (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: "0.86rem" }}>
                    <span style={{ color: "#334155" }}>
                      {s.name} × {s.quantity}
                    </span>
                    <strong style={{ color: "#142B50" }}>
                      {formatCurrency(Number(s.price) * Number(s.quantity))}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ paddingTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem", color: "#64748B" }}>
              <span>Phí khám bác sĩ</span>
              <span>{formatCurrency(doctorFee)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem", color: "#64748B" }}>
              <span>Tổng phí dịch vụ</span>
              <span>{formatCurrency(serviceFeeTotal)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 8, borderTop: "1px dashed #CBD5E1" }}>
              <strong style={{ color: "#142B50" }}>Tổng dự kiến</strong>
              <span className="price-text" style={{ fontSize: "1.25rem" }}>{formatCurrency(grandTotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
