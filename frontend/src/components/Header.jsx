import { NavLink } from "react-router-dom";

export default function Header({ selectedCount = 0 }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand">
          <span className="brand-badge">+</span>
          <span>Phòng khám MediCare</span>
        </NavLink>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Trang chủ
          </NavLink>
          <NavLink to="/doctors" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Bác sĩ &amp; Lịch trực
          </NavLink>
          <NavLink to="/booking" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Đặt lịch khám {selectedCount > 0 ? `(${selectedCount})` : ""}
          </NavLink>
          <NavLink to="/appointments" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Tra cứu lịch hẹn
          </NavLink>
          <NavLink to="/admin" className="nav-link nav-link-admin">
            Quản trị (Admin)
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
