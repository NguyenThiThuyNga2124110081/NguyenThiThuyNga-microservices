import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { CalendarPlus, ChevronDown, Clock, MapPin, Menu, Phone, ShieldCheck, UserCheck, X } from "lucide-react";
import MedicareLogo from "./MedicareLogo";
import { getCurrentUser, subscribeAuthChange } from "../services/authService";

export default function ClientHeader({ selectedCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  useEffect(() => subscribeAuthChange(setCurrentUser), []);

  return (
    <header className="client-header-wrap">
      <div className="client-topbar">
        <div className="container client-topbar-inner">
          <div className="topbar-items">
            <span className="topbar-item">
              <Phone size={14} color="#38BDF8" />
              <span>Hotline: <strong>1900 6868</strong></span>
            </span>
            <span className="topbar-item">
              <Clock size={14} color="#38BDF8" />
              <span>Giờ làm việc: Thứ 2 – Thứ 7 (07:30 – 17:30)</span>
            </span>
            <span className="topbar-item">
              <MapPin size={14} color="#38BDF8" />
              <span>227 Nguyễn Văn Cừ, P.4, Q.5, TP. Hồ Chí Minh</span>
            </span>
          </div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.78rem", color: "#BAE6FD" }}>
            <UserCheck size={14} color="#38BDF8" />
            <span>Tài khoản thử nghiệm: <strong style={{ color: "#FFFFFF" }}>{currentUser.fullName}</strong> ({currentUser.role})</span>
          </div>
        </div>
      </div>

      <div className="client-navbar">
        <div className="container client-navbar-inner">
          <Link to="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
            <MedicareLogo size={42} darkText />
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Mở menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <nav className={`client-nav-links ${menuOpen ? "open" : ""}`}>
            <NavLink to="/" end className={({ isActive }) => `client-nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Trang chủ
            </NavLink>
            <NavLink to="/specialties" className={({ isActive }) => `client-nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              <span>Chuyên khoa</span>
              <ChevronDown size={14} />
            </NavLink>
            <NavLink to="/doctors" className={({ isActive }) => `client-nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Đội ngũ bác sĩ
            </NavLink>
            <NavLink to="/services" className={({ isActive }) => `client-nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Dịch vụ y tế
            </NavLink>
            <NavLink to="/pharmacy" className={({ isActive }) => `client-nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Quầy thuốc
            </NavLink>
            <NavLink to="/appointments" className={({ isActive }) => `client-nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Tra cứu lịch hẹn
            </NavLink>
            <NavLink to="/my-records" className={({ isActive }) => `client-nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Hồ sơ &amp; Hóa đơn
            </NavLink>
          </nav>

          <div className="navbar-actions">
            <Link to="/booking" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
              <CalendarPlus size={16} />
              <span>Đặt lịch khám{selectedCount > 0 ? ` (${selectedCount})` : ""}</span>
            </Link>
            <Link to="/admin" className="btn btn-outline btn-sm" title="Quản trị phòng khám">
              <ShieldCheck size={16} />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
