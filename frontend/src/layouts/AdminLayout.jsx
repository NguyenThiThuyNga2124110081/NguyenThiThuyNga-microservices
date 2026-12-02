import { NavLink, Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-title">MediCare Admin</div>
        <NavLink to="/admin" end className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Tổng quan (Dashboard)
        </NavLink>
        <NavLink to="/admin/patients" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Quản lý Bệnh nhân
        </NavLink>
        <NavLink to="/admin/doctors" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Quản lý Bác sĩ
        </NavLink>
        <NavLink to="/admin/schedules" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Quản lý Ca trực
        </NavLink>
        <NavLink to="/admin/services" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Quản lý Dịch vụ khám
        </NavLink>
        <NavLink to="/admin/appointments" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Quản lý Lịch hẹn
        </NavLink>
        <div style={{ marginTop: "auto", paddingTop: 20 }}>
          <NavLink to="/" className="admin-nav-link" style={{ background: "#1e293b", textAlign: "center" }}>
            &larr; Về trang Khách hàng
          </NavLink>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-topbar">
          <h2 style={{ fontSize: "1.2rem" }}>Hệ thống Quản trị Phòng khám (Microservices)</h2>
          <span className="badge badge-success">Backend Ports: 8081 / 8082 / 8083</span>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
