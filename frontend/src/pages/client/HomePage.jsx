import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  FileSearch,
  FlaskConical,
  LayoutGrid,
  MonitorCheck,
  Pill,
  Search,
  Stethoscope
} from "lucide-react";
import { doctorService } from "../../services/doctorService";
import { medicalServiceApi } from "../../services/medicalServiceApi";
import HeroBanner from "../../components/HeroBanner";
import SectionTitle from "../../components/SectionTitle";
import { getSpecialtyIcon } from "../../components/SpecialtyCard";
import DoctorCard from "../../components/DoctorCard";
import MedicalServiceCard from "../../components/MedicalServiceCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorState from "../../components/ErrorState";
import { formatCurrency } from "../../utils/formatters";
import clinicWaitingImg from "../../assets/images/clinic-waiting.jpg";
import clinicPharmacyImg from "../../assets/images/clinic-pharmacy.jpg";
import clinicLabImg from "../../assets/images/clinic-lab.jpg";
import stethoscopeImg from "../../assets/images/stethoscope.jpg";

export default function HomePage({ onQuickAddService }) {
  const navigate = useNavigate();
  const [specialties, setSpecialties] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailService, setDetailService] = useState(null);

  async function loadHomeData() {
    setLoading(true);
    setError("");
    try {
      const [specData, docData, srvData] = await Promise.all([
        doctorService.getSpecialties(),
        doctorService.getAll(),
        medicalServiceApi.getAll()
      ]);
      setSpecialties(specData.slice(0, 7));
      setDoctors(docData.slice(0, 4));
      setServices(srvData.slice(0, 4));
    } catch {
      setError("Không thể tải thông tin phòng khám từ hệ thống. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHomeData();
  }, []);

  const handleBookService = (srv) => {
    if (onQuickAddService) {
      onQuickAddService(srv);
    }
    navigate("/booking");
  };

  return (
    <div>
      <HeroBanner />

      <div className="container">
        {/* Thanh tiện ích nhanh 5 cột giống ảnh thiết kế mẫu */}
        <section className="quick-strip">
          <Link to="/booking" className="quick-tile">
            <div className="quick-tile-icon"><CalendarPlus size={21} /></div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "#142B50" }}>Đặt lịch khám</div>
              <div style={{ fontSize: "0.79rem", color: "#64748B" }}>Đăng ký nhanh, chọn bác sĩ và thời gian</div>
            </div>
          </Link>
          <Link to="/doctors" className="quick-tile">
            <div className="quick-tile-icon"><Search size={21} /></div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "#142B50" }}>Tìm bác sĩ</div>
              <div style={{ fontSize: "0.79rem", color: "#64748B" }}>Xem danh sách và thông tin bác sĩ</div>
            </div>
          </Link>
          <Link to="/appointments" className="quick-tile">
            <div className="quick-tile-icon"><FileSearch size={21} /></div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "#142B50" }}>Tra cứu lịch hẹn</div>
              <div style={{ fontSize: "0.79rem", color: "#64748B" }}>Kiểm tra trạng thái lịch đã đặt</div>
            </div>
          </Link>
          <Link to="/services" className="quick-tile">
            <div className="quick-tile-icon"><FlaskConical size={21} /></div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "#142B50" }}>Dịch vụ xét nghiệm</div>
              <div style={{ fontSize: "0.79rem", color: "#64748B" }}>Các xét nghiệm y tế phổ biến</div>
            </div>
          </Link>
          <Link to="/pharmacy" className="quick-tile">
            <div className="quick-tile-icon"><Pill size={21} /></div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "#142B50" }}>Tra cứu thuốc</div>
              <div style={{ fontSize: "0.79rem", color: "#64748B" }}>Thông tin quầy thuốc MediCare</div>
            </div>
          </Link>
        </section>

        {/* Khu vực 3 cột: Ảnh sảnh tiếp đón | Giới thiệu về MediCare | Tóm tắt Phòng khám & Quầy thuốc */}
        <section className="intro-tri-grid">
          <div className="intro-photo-wrap">
            <img src={clinicWaitingImg} alt="Không gian phòng chờ và tiếp đón MediCare" />
          </div>

          <div className="intro-mid-panel">
            <h2 className="section-title" style={{ marginBottom: 8 }}>Giới thiệu về MediCare</h2>
            <p style={{ color: "#475569", fontSize: "0.92rem", marginBottom: 18 }}>
              MediCare là phòng khám đa khoa kết hợp quầy thuốc, cung cấp dịch vụ khám chữa bệnh,
              xét nghiệm, cấp phát thuốc và tư vấn sử dụng thuốc an toàn, hiệu quả.
            </p>
            <div className="grid-2" style={{ gap: 14 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div className="quick-tile-icon" style={{ width: 38, height: 38 }}><Stethoscope size={18} /></div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#142B50" }}>Đội ngũ bác sĩ chuyên khoa</div>
                  <div style={{ fontSize: "0.78rem", color: "#64748B" }}>Giàu kinh nghiệm, tận tâm</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div className="quick-tile-icon" style={{ width: 38, height: 38 }}><MonitorCheck size={18} /></div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#142B50" }}>Trang thiết bị hiện đại</div>
                  <div style={{ fontSize: "0.78rem", color: "#64748B" }}>Hỗ trợ chẩn đoán chính xác</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div className="quick-tile-icon" style={{ width: 38, height: 38 }}><CalendarCheck size={18} /></div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#142B50" }}>Đặt lịch thuận tiện</div>
                  <div style={{ fontSize: "0.78rem", color: "#64748B" }}>Nhanh chóng, tiết kiệm thời gian</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div className="quick-tile-icon" style={{ width: 38, height: 38 }}><Pill size={18} /></div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#142B50" }}>Quầy thuốc thuận tiện</div>
                  <div style={{ fontSize: "0.78rem", color: "#64748B" }}>Cấp phát theo đơn và tư vấn</div>
                </div>
              </div>
            </div>
          </div>

          <div className="intro-summary-card">
            <img src={stethoscopeImg} alt="" className="intro-stethoscope-bg" />
            <div style={{ position: "relative", zIndex: 1 }}>
              <h3 style={{ fontSize: "1.08rem", color: "#142B50", marginBottom: 14 }}>
                Phòng khám &amp; <br />Quầy thuốc MediCare
              </h3>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: "0.88rem", color: "#1E293B", fontWeight: 600 }}>
                <li style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <CheckCircle2 size={17} color="#16A34A" /> Khám đa chuyên khoa
                </li>
                <li style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <CheckCircle2 size={17} color="#16A34A" /> Dịch vụ xét nghiệm
                </li>
                <li style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <CheckCircle2 size={17} color="#16A34A" /> Cấp phát thuốc theo đơn
                </li>
                <li style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <CheckCircle2 size={17} color="#16A34A" /> Tư vấn sử dụng thuốc
                </li>
              </ul>
            </div>
          </div>
        </section>

        {loading ? (
          <LoadingSpinner text="Đang tải chuyên khoa, bác sĩ và dịch vụ khám..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadHomeData} />
        ) : (
          <>
            {/* Chuyên khoa nổi bật (hàng ngang 8 ô giống ảnh thiết kế mẫu) */}
            <section className="section-block">
              <div className="section-header">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div className="quick-tile-icon" style={{ width: 38, height: 38 }}>
                    <Stethoscope size={19} />
                  </div>
                  <h2 className="section-title">Chuyên khoa nổi bật</h2>
                </div>
                <Link to="/specialties" style={{ color: "#2563EB", fontWeight: 700, fontSize: "0.9rem", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <span>Xem tất cả chuyên khoa</span>
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="specialty-row-grid">
                {specialties.map((sp) => {
                  const IconComp = getSpecialtyIcon(sp.iconName);
                  return (
                    <Link
                      key={sp.id}
                      to={`/doctors?specialty=${encodeURIComponent(sp.name)}`}
                      className="specialty-mini-tile"
                    >
                      <div className="specialty-mini-icon">
                        <IconComp size={24} />
                      </div>
                      <span style={{ fontWeight: 700, fontSize: "0.86rem", color: "#142B50" }}>
                        {sp.name}
                      </span>
                    </Link>
                  );
                })}
                <Link to="/specialties" className="specialty-mini-tile">
                  <div className="specialty-mini-icon" style={{ background: "#E8F3FF" }}>
                    <LayoutGrid size={24} />
                  </div>
                  <span style={{ fontWeight: 700, fontSize: "0.86rem", color: "#142B50" }}>
                    Các chuyên khoa khác
                  </span>
                </Link>
              </div>
            </section>

            {/* Đội ngũ bác sĩ */}
            <section className="section-block">
              <SectionTitle
                title="Đội ngũ Bác sĩ tiêu biểu"
                subtitle="Chọn bác sĩ chuyên khoa phù hợp để xem lịch trực và đặt lịch khám trực tuyến"
                linkTo="/doctors"
                linkText="Xem tất cả bác sĩ"
              />
              <div className="grid-4">
                {doctors.map((doc) => (
                  <DoctorCard key={doc.id} doctor={doc} />
                ))}
              </div>
            </section>

            {/* Dịch vụ khám & xét nghiệm */}
            <section className="section-block">
              <SectionTitle
                title="Dịch vụ Khám & Xét nghiệm"
                subtitle="Chi phí công khai minh bạch, thực hiện theo lịch hẹn đã đăng ký"
                linkTo="/services"
                linkText="Xem tất cả dịch vụ"
              />
              <div className="grid-4">
                {services.map((srv) => (
                  <MedicalServiceCard
                    key={srv.id}
                    service={srv}
                    onViewDetail={setDetailService}
                    onBook={handleBookService}
                  />
                ))}
              </div>
            </section>
          </>
        )}

        {/* Khu vực phòng xét nghiệm & Quầy thuốc MediCare bằng hình ảnh thực tế */}
        <section className="grid-2">
          <div className="card" style={{ padding: 0, overflow: "hidden", display: "grid", gridTemplateColumns: "0.95fr 1.05fr" }}>
            <img
              src={clinicLabImg}
              alt="Phòng xét nghiệm chẩn đoán MediCare"
              style={{ width: "100%", height: "100%", minHeight: 220, objectFit: "cover" }}
            />
            <div style={{ padding: 22, display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <span className="badge badge-primary" style={{ width: "fit-content", marginBottom: 8 }}>Cận lâm sàng</span>
              <h3 style={{ fontSize: "1.12rem", color: "#142B50", marginBottom: 8 }}>
                Phòng xét nghiệm &amp; Chẩn đoán hình ảnh
              </h3>
              <p style={{ fontSize: "0.86rem", color: "#475569", marginBottom: 14 }}>
                Trang bị hệ thống xét nghiệm sinh hóa, huyết học và siêu âm hỗ trợ bác sĩ chẩn đoán kịp thời.
              </p>
              <Link to="/services" className="btn btn-outline btn-sm" style={{ width: "fit-content" }}>
                Xem danh mục dịch vụ <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden", display: "grid", gridTemplateColumns: "0.95fr 1.05fr" }}>
            <img
              src={clinicPharmacyImg}
              alt="Quầy thuốc MediCare"
              style={{ width: "100%", height: "100%", minHeight: 220, objectFit: "cover" }}
            />
            <div style={{ padding: 22, display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <span className="badge badge-primary" style={{ width: "fit-content", marginBottom: 8 }}>Quầy thuốc trực thuộc</span>
              <h3 style={{ fontSize: "1.12rem", color: "#142B50", marginBottom: 8 }}>
                Quầy thuốc &amp; Tư vấn dược MediCare
              </h3>
              <p style={{ fontSize: "0.86rem", color: "#475569", marginBottom: 14 }}>
                Cấp phát thuốc theo đơn sau thăm khám và hướng dẫn liều dùng an toàn trực tiếp tại phòng khám.
              </p>
              <Link to="/pharmacy" className="btn btn-primary btn-sm" style={{ width: "fit-content" }}>
                Tìm hiểu quầy thuốc <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Modal chi tiết dịch vụ */}
      {detailService && (
        <div className="modal-backdrop" onClick={() => setDetailService(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <span className="badge badge-primary" style={{ marginBottom: 10 }}>{detailService.specialty}</span>
            <h3 style={{ fontSize: "1.25rem", color: "#142B50", marginBottom: 8 }}>{detailService.name}</h3>
            <p style={{ color: "#475569", fontSize: "0.92rem", marginBottom: 14 }}>
              {detailService.description || "Dịch vụ thăm khám và kiểm tra chuyên khoa tại MediCare."}
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", background: "#F4F7FC", borderRadius: 10, marginBottom: 18 }}>
              <span style={{ color: "#64748B", fontSize: "0.9rem" }}>Thời lượng: {detailService.durationMinutes || 30} phút</span>
              <span className="price-text">{formatCurrency(detailService.price)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setDetailService(null)}>Đóng</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const target = detailService;
                  setDetailService(null);
                  handleBookService(target);
                }}
              >
                <CalendarPlus size={16} /> Chọn dịch vụ để đặt lịch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
