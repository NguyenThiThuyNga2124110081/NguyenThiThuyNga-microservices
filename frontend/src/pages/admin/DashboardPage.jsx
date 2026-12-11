import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  Clock,
  FileText,
  FolderKanban,
  History,
  Stethoscope,
  UserPlus,
  Users
} from "lucide-react";
import { patientService } from "../../services/patientService";
import { doctorService } from "../../services/doctorService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import { appointmentService } from "../../services/appointmentService";
import { examinationService } from "../../services/examinationService";
import { pharmacyService } from "../../services/pharmacyService";
import { billingService } from "../../services/billingService";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorState from "../../components/ErrorState";
import doctorDefaultImg from "../../assets/images/doctor-default.jpg";

const DONUT_COLORS = ["#2563EB", "#38BDF8", "#0EA5E9", "#818CF8", "#10B981", "#F59E0B"];

export default function DashboardPage() {
  const [data, setData] = useState({
    patients: [],
    doctors: [],
    specialties: [],
    schedules: [],
    services: [],
    appointments: [],
    notes: [],
    histories: [],
    examinations: [],
    medicines: [],
    medicineAlerts: { lowStockMedicines: [], expiringMedicines: [], expiredMedicines: [] },
    revenueStats: { totalRevenue: 0, clinicRevenue: 0, pharmacyRevenue: 0, paidInvoices: 0, totalInvoices: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const [
        patientsRes,
        doctorsRes,
        specialtiesRes,
        schedulesRes,
        servicesRes,
        appointmentsRes,
        notesRes,
        historiesRes,
        examsRes,
        medsRes,
        alertsRes,
        revRes
      ] = await Promise.allSettled([
        patientService.getAll(),
        doctorService.getAll(),
        doctorService.getSpecialties(),
        doctorService.getSchedules(),
        medicalServiceApi.getAll(),
        appointmentService.getAll(),
        appointmentService.getAllNotes(),
        appointmentService.getAllStatusHistories(),
        examinationService.getAll(),
        pharmacyService.getAllMedicines(),
        pharmacyService.getAlerts(20, 60),
        billingService.getStatistics({ period: "MONTH" })
      ]);

      setData({
        patients: patientsRes.status === "fulfilled" ? patientsRes.value : [],
        doctors: doctorsRes.status === "fulfilled" ? doctorsRes.value : [],
        specialties: specialtiesRes.status === "fulfilled" ? specialtiesRes.value : [],
        schedules: schedulesRes.status === "fulfilled" ? schedulesRes.value : [],
        services: servicesRes.status === "fulfilled" ? servicesRes.value : [],
        appointments: appointmentsRes.status === "fulfilled" ? appointmentsRes.value : [],
        notes: notesRes.status === "fulfilled" ? notesRes.value : [],
        histories: historiesRes.status === "fulfilled" ? historiesRes.value : [],
        examinations: examsRes.status === "fulfilled" ? examsRes.value : [],
        medicines: medsRes.status === "fulfilled" ? medsRes.value : [],
        medicineAlerts: alertsRes.status === "fulfilled" ? alertsRes.value : { lowStockMedicines: [], expiringMedicines: [], expiredMedicines: [] },
        revenueStats: revRes.status === "fulfilled" ? revRes.value : { totalRevenue: 0, clinicRevenue: 0, pharmacyRevenue: 0, paidInvoices: 0, totalInvoices: 0 }
      });
    } catch {
      setError("Không thể tổng hợp đầy đủ dữ liệu từ các dịch vụ hệ thống. Vui lòng kiểm tra kết nối backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner text="Đang tổng hợp dữ liệu quản trị..." />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;

  const { patients, doctors, specialties, schedules, services, appointments, notes, histories, examinations, medicines, medicineAlerts, revenueStats } = data;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayAppsCount = appointments.filter((a) => (a.appointmentDateTime || "").startsWith(todayStr)).length;
  const lowStockCount = medicineAlerts?.lowStockMedicines?.length || 0;
  const expiringCount = (medicineAlerts?.expiringMedicines?.length || 0) + (medicineAlerts?.expiredMedicines?.length || 0);

  const pendingApps = appointments.filter((a) => a.status === "PENDING");
  const confirmedApps = appointments.filter((a) => a.status === "CONFIRMED");
  const completedApps = appointments.filter((a) => a.status === "COMPLETED");
  const activeApps = appointments.filter((a) => a.status !== "CANCELLED");

  const totalRevenue = activeApps.reduce((sum, a) => sum + Number(a.totalFee || 0), 0);

  const availableSchedules = schedules.filter((s) => s.status === "AVAILABLE");
  const fullSchedules = schedules.filter((s) => s.status === "FULL");

  // Thống kê doanh thu thực tế theo tháng từ trường appointmentDateTime
  const monthBuckets = new Map();
  activeApps.forEach((app) => {
    const dt = app.appointmentDateTime ? new Date(app.appointmentDateTime) : null;
    const key = dt && !Number.isNaN(dt.getTime()) ? `T${dt.getMonth() + 1}` : "Khác";
    monthBuckets.set(key, (monthBuckets.get(key) || 0) + Number(app.totalFee || 0));
  });
  const barSeries = Array.from(monthBuckets.entries()).slice(-6);
  const maxBar = Math.max(...barSeries.map(([, val]) => val), 1);

  // Thống kê cơ cấu chuyên khoa thực tế từ danh sách lịch hẹn
  const deptCounts = new Map();
  appointments.forEach((app) => {
    const dept = app.department || "Khác";
    deptCounts.set(dept, (deptCounts.get(dept) || 0) + 1);
  });
  const totalDeptApps = appointments.length || 1;
  const deptItems = Array.from(deptCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  let cumulativePercent = 0;
  const donutSegments = deptItems.map(([name, count], idx) => {
    const pct = Math.round((count / totalDeptApps) * 100);
    const start = cumulativePercent;
    cumulativePercent += pct;
    return {
      name,
      count,
      pct,
      start,
      color: DONUT_COLORS[idx % DONUT_COLORS.length]
    };
  });

  const sortedAppointments = [...appointments].sort((a, b) => b.id - a.id).slice(0, 5);
  const recentHistories = [...histories].sort((a, b) => b.id - a.id).slice(0, 5);
  const recentNotes = [...notes].sort((a, b) => b.id - a.id).slice(0, 4);

  const statCards = [
    { label: "Bệnh nhân", value: patients.length, sub: "Hồ sơ đang lưu", icon: Users, color: "#2563EB" },
    { label: "Bác sĩ", value: doctors.length, sub: `${doctors.filter((d) => d.isActive !== false).length} đang hoạt động`, icon: Stethoscope, color: "#0EA5E9" },
    { label: "Tổng lịch hẹn", value: appointments.length, sub: `${todayAppsCount} lịch trong ngày · ${completedApps.length} xong`, icon: CalendarCheck, color: "#16A34A" },
    { label: "Lượt khám bệnh", value: examinations.length, sub: `${services.length} dịch vụ · ${specialties.length} khoa`, icon: Activity, color: "#0284C7" },
    { label: "Kho thuốc", value: medicines.length, sub: `${lowStockCount} sắp hết · ${expiringCount} cận hạn`, icon: ClipboardList, color: "#D97706" },
    { label: "Doanh thu thực thu", value: formatCurrency(revenueStats?.totalRevenue || totalRevenue), sub: `${revenueStats?.paidInvoices || 0} hóa đơn đã thu`, icon: FolderKanban, color: "#6366F1" }
  ];

  return (
    <div>
      {/* 6 KPI cards thật từ Database */}
      <div className="admin-stat-grid">
        {statCards.map((item) => {
          const IconComp = item.icon;
          return (
            <div key={item.label} className="admin-stat-card">
              <div className="admin-stat-icon" style={{ color: item.color }}>
                <IconComp size={22} />
              </div>
              <div>
                <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "#142B50", lineHeight: 1.1 }}>
                  {item.value}
                </div>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#334155" }}>{item.label}</div>
                <div style={{ fontSize: "0.74rem", color: "#64748B" }}>{item.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hàng giữa: Lịch hẹn gần đây + Hàng đợi / Ca trực + Doanh thu thực tế */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.9fr 1fr", gap: 18, marginBottom: 22 }}>
        {/* Lịch hẹn mới nhất */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <CalendarCheck size={18} color="#2563EB" />
              <h3 style={{ fontSize: "1rem", color: "#142B50" }}>Lịch hẹn khám mới nhất</h3>
            </div>
            <Link to="/admin/appointments" style={{ fontSize: "0.82rem", fontWeight: 700, color: "#2563EB", display: "inline-flex", alignItems: "center", gap: 4 }}>
              Xem tất cả <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {sortedAppointments.map((app) => (
              <div
                key={app.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 12,
                  background: "#F8FAFC",
                  border: "1px solid #EEF2F7"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="badge badge-primary">#{app.id}</span>
                  <img
                    src={doctorDefaultImg}
                    alt={app.doctorName}
                    style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover" }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.86rem", color: "#142B50" }}>{app.doctorName}</div>
                    <div style={{ fontSize: "0.76rem", color: "#64748B" }}>
                      {app.department} · {formatDateTime(app.appointmentDateTime)}
                    </div>
                  </div>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Hàng đợi & Tình trạng ca trực */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <Users size={18} color="#2563EB" />
              <h3 style={{ fontSize: "1rem", color: "#142B50" }}>Hàng đợi tiếp nhận</h3>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: "#142B50", lineHeight: 1.1 }}>
                  {pendingApps.length + confirmedApps.length}
                </div>
                <div style={{ fontSize: "0.84rem", color: "#64748B", marginTop: 4 }}>
                  Phiếu chờ khám / chờ xác nhận
                </div>
              </div>
              <div style={{ textAlign: "right", fontSize: "0.8rem", color: "#475569" }}>
                <div>Chờ xác nhận: <strong>{pendingApps.length}</strong></div>
                <div>Đã xác nhận: <strong>{confirmedApps.length}</strong></div>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 20, flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <CalendarClock size={18} color="#2563EB" />
              <h3 style={{ fontSize: "1rem", color: "#142B50" }}>Tình trạng ca trực bác sĩ</h3>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ padding: 10, borderRadius: 10, background: "#EFF6FF", textAlign: "center" }}>
                <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "#1D4ED8" }}>{schedules.length}</div>
                <div style={{ fontSize: "0.76rem", color: "#475569" }}>Tổng ca trực</div>
              </div>
              <div style={{ padding: 10, borderRadius: 10, background: "#DCFCE7", textAlign: "center" }}>
                <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "#15803D" }}>{availableSchedules.length}</div>
                <div style={{ fontSize: "0.76rem", color: "#166534" }}>Còn lịch trống</div>
              </div>
              <div style={{ padding: 10, borderRadius: 10, background: "#FEF3C7", textAlign: "center" }}>
                <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "#B45309" }}>{fullSchedules.length}</div>
                <div style={{ fontSize: "0.76rem", color: "#92400E" }}>Ca đã đầy</div>
              </div>
              <div style={{ padding: 10, borderRadius: 10, background: "#F1F5F9", textAlign: "center" }}>
                <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "#334155" }}>{completedApps.length}</div>
                <div style={{ fontSize: "0.76rem", color: "#475569" }}>Đã hoàn thành</div>
              </div>
            </div>
          </div>
        </div>

        {/* Biểu đồ doanh thu phòng khám thực tế (SVG) */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Activity size={18} color="#2563EB" />
              <h3 style={{ fontSize: "1rem", color: "#142B50" }}>Doanh thu lịch khám</h3>
            </div>
            <span className="badge badge-primary">Dữ liệu thực</span>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: "0.78rem", color: "#64748B" }}>Tổng phí khám (không tính lịch đã hủy)</div>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "#142B50" }}>
              {formatCurrency(totalRevenue)}
            </div>
          </div>

          {barSeries.length === 0 ? (
            <p style={{ fontSize: "0.84rem", color: "#64748B" }}>Chưa có dữ liệu doanh thu.</p>
          ) : (
            <svg viewBox="0 0 280 150" style={{ width: "100%", height: 150 }}>
              <line x1="16" y1="120" x2="268" y2="120" stroke="#E2E8F0" strokeWidth="1" />
              {barSeries.map(([label, val], idx) => {
                const barWidth = 26;
                const gap = (240 - barSeries.length * barWidth) / Math.max(barSeries.length, 1);
                const x = 24 + idx * (barWidth + gap);
                const h = Math.max(12, Math.round((val / maxBar) * 90));
                const y = 120 - h;
                return (
                  <g key={label}>
                    <rect x={x} y={y} width={barWidth} height={h} rx="6" fill={idx % 2 === 0 ? "#2563EB" : "#38BDF8"} />
                    <text x={x + barWidth / 2} y="138" textAnchor="middle" fontSize="11" fill="#64748B" fontWeight="600">
                      {label}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Thanh thao tác nhanh */}
      <div className="admin-quick-bar">
        <Link to="/admin/patients" className="admin-quick-btn">
          <UserPlus size={18} color="#2563EB" /> Tiếp nhận bệnh nhân
        </Link>
        <Link to="/admin/appointments" className="admin-quick-btn">
          <CalendarCheck size={18} color="#2563EB" /> Quản lý lịch hẹn
        </Link>
        <Link to="/admin/doctors" className="admin-quick-btn">
          <Stethoscope size={18} color="#2563EB" /> Quản lý bác sĩ
        </Link>
        <Link to="/admin/schedules" className="admin-quick-btn">
          <CalendarClock size={18} color="#2563EB" /> Xếp ca trực bác sĩ
        </Link>
        <Link to="/admin/services" className="admin-quick-btn">
          <ClipboardList size={18} color="#2563EB" /> Dịch vụ khám bệnh
        </Link>
        <Link to="/admin/examinations" className="admin-quick-btn">
          <Activity size={18} color="#2563EB" /> Khám &amp; Kê đơn
        </Link>
        <Link to="/admin/medicines" className="admin-quick-btn">
          <FolderKanban size={18} color="#2563EB" /> Quầy thuốc &amp; Kho
        </Link>
        <Link to="/admin/invoices" className="admin-quick-btn">
          <FileText size={18} color="#2563EB" /> Hóa đơn &amp; Thu ngân
        </Link>
      </div>

      {/* Hàng dưới: Ghi chú điều phối + Cơ cấu chuyên khoa (Donut SVG) + Hoạt động gần đây */}
      <div className="grid-3">
        {/* Ghi chú lịch hẹn thực tế */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <FileText size={18} color="#2563EB" />
              <h3 style={{ fontSize: "1rem", color: "#142B50" }}>Ghi chú điều phối gần đây</h3>
            </div>
            <Link to="/admin/appointment-notes" style={{ fontSize: "0.82rem", fontWeight: 700, color: "#2563EB" }}>
              Chi tiết
            </Link>
          </div>
          {recentNotes.length === 0 ? (
            <p style={{ fontSize: "0.86rem", color: "#64748B" }}>Chưa có ghi chú nào được tạo.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {recentNotes.map((n) => (
                <div key={n.id} style={{ padding: 10, borderRadius: 10, background: "#F8FAFC", border: "1px solid #EEF2F7" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: "#64748B", marginBottom: 4 }}>
                    <span>Lịch hẹn #{n.appointmentId}</span>
                    <span>{n.createdBy}</span>
                  </div>
                  <div style={{ fontSize: "0.86rem", color: "#142B50", fontWeight: 500 }}>{n.note}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cơ cấu khám bệnh theo chuyên khoa (SVG Donut) */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ fontSize: "1rem", color: "#142B50" }}>Cơ cấu khám theo chuyên khoa</h3>
            <span className="badge badge-primary">{appointments.length} lượt</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <svg viewBox="0 0 120 120" style={{ width: 132, height: 132, flexShrink: 0 }}>
              <circle cx="60" cy="60" r="44" fill="none" stroke="#E2E8F0" strokeWidth="16" />
              {donutSegments.map((seg) => {
                const circumference = 2 * Math.PI * 44;
                const dash = (seg.pct / 100) * circumference;
                const offset = -((seg.start / 100) * circumference);
                return (
                  <circle
                    key={seg.name}
                    cx="60"
                    cy="60"
                    r="44"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={offset}
                    transform="rotate(-90 60 60)"
                  />
                );
              })}
              <text x="60" y="57" textAnchor="middle" fontSize="18" fontWeight="800" fill="#142B50">
                {appointments.length}
              </text>
              <text x="60" y="73" textAnchor="middle" fontSize="9.5" fill="#64748B">
                Lượt hẹn
              </text>
            </svg>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
              {donutSegments.map((seg) => (
                <div key={seg.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.84rem" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 7, color: "#334155" }}>
                    <span style={{ width: 10, height: 10, borderRadius: "50%", background: seg.color }} />
                    {seg.name}
                  </span>
                  <strong style={{ color: "#142B50" }}>{seg.pct}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hoạt động gần đây từ AppointmentStatusHistory */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <History size={18} color="#2563EB" />
              <h3 style={{ fontSize: "1rem", color: "#142B50" }}>Hoạt động gần đây</h3>
            </div>
            <Link to="/admin/status-histories" style={{ fontSize: "0.82rem", fontWeight: 700, color: "#2563EB" }}>
              Xem hết
            </Link>
          </div>
          {recentHistories.length === 0 ? (
            <p style={{ fontSize: "0.86rem", color: "#64748B" }}>Chưa có lịch sử thay đổi trạng thái.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {recentHistories.map((h) => (
                <div key={h.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, paddingBottom: 10, borderBottom: "1px dashed #E2E8F0" }}>
                  <div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#142B50" }}>
                      Lịch #{h.appointmentId}: {h.oldStatus || "MỚI"} → {h.newStatus}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#64748B" }}>
                      {h.changeReason || h.changedBy}
                    </div>
                  </div>
                  <div style={{ fontSize: "0.74rem", color: "#94A3B8", whiteSpace: "nowrap" }}>
                    {formatDateTime(h.changedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
