import { Link } from "react-router-dom";
import { ArrowRight, PlayCircle } from "lucide-react";
import heroDoctorsClinicImg from "../assets/images/hero-clinic-doctors.jpg";

export default function HeroBanner() {
  return (
    <section className="hero-section">
      <div className="hero-photo-backdrop" aria-hidden="true">
        <img src={heroDoctorsClinicImg} alt="" className="hero-photo-img" />
        <div className="hero-photo-fade" />
      </div>

      <div className="container">
        <div className="hero-content-col">
          <div className="hero-pill">
            <span>Chăm sóc sức khỏe toàn diện</span>
          </div>

          <h1 className="hero-title">
            An tâm sức khỏe – <br />
            <span>Trọn vẹn niềm tin</span>
          </h1>

          <p className="hero-desc">
            MediCare mang đến dịch vụ khám chữa bệnh chất lượng, đội ngũ bác sĩ chuyên khoa giàu kinh nghiệm cùng quầy thuốc đạt chuẩn, đồng hành chăm sóc sức khỏe cho bạn và gia đình.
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
      </div>
    </section>
  );
}
