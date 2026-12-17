import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  Bell,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  Contact,
  FileText,
  FolderKanban,
  HeartPulse,
  History,
  LayoutDashboard,
  Map,
  Menu,
  Pill,
  Receipt,
  Search,
  Stethoscope,
  UserCog,
  Users,
  BarChart3,
  X
} from "lucide-react";
import { appointmentService } from "../services/appointmentService";
import { getCurrentUser, MOCK_ACCOUNTS, setCurrentUserByRole, subscribeAuthChange } from "../services/authService";
import clinicFacilityImg from "../assets/images/clinic-waiting.jpg";
import doctorDefaultImg from "../assets/images/doctor-default.jpg";
import MedicareLogo from "../components/MedicareLogo";

export default function AdminLayout() {
  const navigate = useNavigate();
  const [globalQuery, setGlobalQuery] = useState("");
  const [pendingCount, setPendingCount] = useState(0);
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeAuthChange((nextUser) => setCurrentUser(nextUser));
    return unsubscribe;
  }, []);

  useEffect(() => {
    async function loadPending() {
      try {
        const list = await appointmentService.getAll();
        setPendingCount(list.filter((a) => a.status === "PENDING").length);
      } catch {
        setPendingCount(0);
      }
    }
    loadPending();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!globalQuery.trim()) return;
    setSidebarOpen(false);
    navigate(`/admin/appointments?q=${encodeURIComponent(globalQuery.trim())}`);
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="admin-shell">
      {sidebarOpen && <div className="admin-sidebar-backdrop" onClick={closeSidebar} />}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`} onClick={(e) => {
        if (e.target.closest("a")) closeSidebar();
      }}>
        <div className="admin-brand">
          <MedicareLogo size={38} darkText={false} />
        </div>

        <NavLink to="/admin" end className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <LayoutDashboard size={17} /> Dashboard
        </NavLink>

        <div className="admin-nav-group-label">Hồ sơ Bệnh nhân</div>
        <NavLink to="/admin/patients" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <Users size={17} /> Bệnh nhân
        </NavLink>
        <NavLink to="/admin/patient-contacts" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <Contact size={17} /> Liên hệ &amp; Địa chỉ
        </NavLink>
        <NavLink to="/admin/medical-histories" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <Activity size={17} /> Tiền sử bệnh lý
        </NavLink>
        <NavLink to="/admin/patient-appointment-histories" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <History size={17} /> Lịch sử đồng bộ khám
        </NavLink>

        <div className="admin-nav-group-label">Bác sĩ &amp; Chuyên khoa</div>
        <NavLink to="/admin/specialties" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <FolderKanban size={17} /> Chuyên khoa
        </NavLink>
        <NavLink to="/admin/doctors" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <Stethoscope size={17} /> Bác sĩ
        </NavLink>
        <NavLink to="/admin/schedules" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <CalendarClock size={17} /> Ca trực bác sĩ
        </NavLink>
        <NavLink to="/admin/services" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <ClipboardList size={17} /> Dịch vụ y tế
        </NavLink>
        <NavLink to="/admin/employees" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <UserCog size={17} /> Nhân viên &amp; Chức vụ
        </NavLink>

        <div className="admin-nav-group-label">Lịch hẹn &amp; Khám bệnh</div>
        <NavLink to="/admin/appointments" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <CalendarCheck size={17} /> Lịch hẹn khám
        </NavLink>
        <NavLink to="/admin/examinations" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <HeartPulse size={17} /> Khám bệnh &amp; Đơn thuốc
        </NavLink>
        <NavLink to="/admin/appointment-details" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <FileText size={17} /> Chi tiết dịch vụ hẹn
        </NavLink>
        <NavLink to="/admin/appointment-notes" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <FileText size={17} /> Ghi chú lịch hẹn
        </NavLink>
        <NavLink to="/admin/status-histories" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <History size={17} /> Lịch sử trạng thái
        </NavLink>

        <div className="admin-nav-group-label">Quầy thuốc &amp; Tài chính</div>
        <NavLink to="/admin/medicines" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <Pill size={17} /> Quầy thuốc &amp; Kho
        </NavLink>
        <NavLink to="/admin/invoices" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <Receipt size={17} /> Hóa đơn &amp; Thanh toán
        </NavLink>
        <NavLink to="/admin/reports" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <BarChart3 size={17} /> Báo cáo thống kê
        </NavLink>

        <div className="admin-nav-group-label">Hệ thống</div>
        <NavLink to="/admin/roadmap" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          <Map size={17} /> Lộ trình mở rộng
        </NavLink>

        <div style={{ marginTop: "auto", paddingTop: 16 }}>
          <div style={{ borderRadius: 12, overflow: "hidden", marginBottom: 12, border: "1px solid rgba(255,255,255,0.12)", background: "#0F1E38" }}>
            <img src={clinicFacilityImg} alt="Phòng khám MediCare" style={{ width: "100%", height: 92, objectFit: "cover", display: "block" }} />
          </div>
          <NavLink to="/" className="admin-nav-link" style={{ background: "rgba(255,255,255,0.08)", justifyContent: "center", color: "#FFFFFF" }}>
            <ArrowLeft size={16} /> Về trang Khách hàng
          </NavLink>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Mở menu quản trị"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h2 style={{ fontSize: "1.15rem", color: "#142B50" }}>Tổng quan quản trị MediCare</h2>
              <p style={{ fontSize: "0.78rem", color: "#64748B" }}>
                Quản lý bệnh nhân, bác sĩ, lịch hẹn và điều phối phòng khám đồng bộ
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <form onSubmit={handleSearchSubmit} className="admin-search-box">
              <Search size={16} color="#64748B" />
              <input
                placeholder="Tìm nhanh mã lịch, bác sĩ, khoa..."
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
              />
            </form>

            <NavLink
              to="/admin/appointments"
              title="Lịch hẹn chờ xác nhận"
              style={{
                position: "relative",
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "#F4F7FC",
                border: "1px solid #E2E8F0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#142B50"
              }}
            >
              <Bell size={18} />
              {pendingCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: -5,
                    right: -5,
                    background: "#EF4444",
                    color: "#FFFFFF",
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    minWidth: 18,
                    height: 18,
                    borderRadius: 999,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 4px"
                  }}
                >
                  {pendingCount}
                </span>
              )}
            </NavLink>

            <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 10, borderLeft: "1px solid #E2E8F0" }}>
              <img
                src={doctorDefaultImg}
                alt={currentUser.fullName}
                style={{ width: 38, height: 38, borderRadius: "50%", objectFit: "cover", border: "2px solid #E8F3FF" }}
              />
              <div style={{ lineHeight: 1.25 }}>
                <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#142B50" }}>{currentUser.fullName}</div>
                <select
                  aria-label="Chuyển tài khoản giả lập"
                  value={currentUser.role}
                  onChange={(e) => setCurrentUserByRole(e.target.value)}
                  className="mock-role-select"
                  title={`Tài khoản giả lập: @${currentUser.username} (${currentUser.department})`}
                >
                  {MOCK_ACCOUNTS.map((acc) => (
                    <option key={acc.role} value={acc.role}>
                      {acc.roleLabel} ({acc.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <Outlet />
      </div>
    </div>
  );
}
