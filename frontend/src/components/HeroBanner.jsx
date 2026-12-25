import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck2, HeartPulse, Pill, PlayCircle, Stethoscope } from "lucide-react";

export default function HeroBanner() {
  return (
    <section className="hero-section">
      <div className="hero-glow-circle hero-glow-1" aria-hidden="true" />
      <div className="hero-glow-circle hero-glow-2" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-content-col">
          <div className="hero-pill">
            <HeartPulse size={15} color="#2563EB" />
            <span>Chăm sóc sức khỏe toàn diện</span>
          </div>

          <h1 className="hero-title">
            An tâm sức khỏe – <br />
            <span>Trọn vẹn niềm tin</span>
          </h1>

          <p className="hero-desc">
            Khám đa khoa chuyên sâu kết hợp quầy thuốc đạt chuẩn — đặt lịch nhanh chóng, chăm sóc tận tâm.
          </p>

          <div className="hero-actions">
            <Link to="/booking" className="btn btn-primary btn-lg">
              <span>Đặt lịch khám ngay</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/services" className="btn btn-white-outline btn-lg">
              <PlayCircle size={18} color="#2563EB" />
              <span>Khám phá dịch vụ</span>
            </Link>
          </div>
        </div>

        <div className="hero-visual-panel" aria-hidden="true">
          <div className="hero-emblem-card">
            <div className="hero-emblem-icon">
              <HeartPulse size={44} color="#2563EB" />
            </div>
            <div className="hero-emblem-title">MediCare Clinic &amp; Pharmacy</div>
            <div className="hero-emblem-chips">
              <span><Stethoscope size={15} /> Khám chuyên khoa</span>
              <span><CalendarCheck2 size={15} /> Đặt lịch nhanh</span>
              <span><Pill size={15} /> Quầy thuốc chuẩn</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
