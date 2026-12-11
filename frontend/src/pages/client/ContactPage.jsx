import { useState } from "react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import SectionTitle from "../../components/SectionTitle";

export default function ContactPage() {
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", topic: "Tư vấn đặt lịch", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setForm({ fullName: "", phone: "", email: "", topic: "Tư vấn đặt lịch", message: "" });
  };

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      <SectionTitle
        eyebrow="Liên hệ MediCare"
        title="Kết nối với Phòng khám & Quầy thuốc MediCare"
        subtitle="Đội ngũ tiếp nhận hỗ trợ đặt lịch, giải đáp dịch vụ y tế và tư vấn quầy thuốc từ Thứ 2 đến Thứ 7."
      />

      <div className="grid-2" style={{ alignItems: "start" }}>
        <div className="card" style={{ display: "grid", gap: 16 }}>
          <h3 style={{ color: "#142B50" }}>Thông tin liên hệ trực tiếp</h3>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <MapPin size={20} color="#2563EB" style={{ flexShrink: 0, marginTop: 2 }} />
            <div><strong>Địa chỉ phòng khám</strong><p style={{ color: "#475569" }}>227 Nguyễn Văn Cừ, Phường 4, Quận 5, TP. Hồ Chí Minh</p></div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <Phone size={20} color="#2563EB" style={{ flexShrink: 0, marginTop: 2 }} />
            <div><strong>Hotline tiếp nhận</strong><p style={{ color: "#475569" }}>1900 6868 (Hỗ trợ đặt lịch &amp; tư vấn nhanh)</p></div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <Mail size={20} color="#2563EB" style={{ flexShrink: 0, marginTop: 2 }} />
            <div><strong>Email hỗ trợ</strong><p style={{ color: "#475569" }}>contact@medicare-clinic.local</p></div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <Clock size={20} color="#2563EB" style={{ flexShrink: 0, marginTop: 2 }} />
            <div><strong>Giờ làm việc</strong><p style={{ color: "#475569" }}>Thứ 2 – Thứ 7: 07:30 – 17:30 (Quầy thuốc hoạt động xuyên suốt giờ khám)</p></div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ color: "#142B50", marginBottom: 14 }}>Gửi yêu cầu tư vấn</h3>
          {sent && (
            <div className="alert alert-success" style={{ marginBottom: 14 }}>
              Cảm ơn bạn đã gửi thông tin! Bộ phận tiếp nhận MediCare đã ghi nhận yêu cầu tư vấn của bạn.
            </div>
          )}
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
            <div className="form-group">
              <label>Họ và tên *</label>
              <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Nguyễn Văn An" required />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div className="form-group">
                <label>Số điện thoại *</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0901234567" required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@gmail.com" />
              </div>
            </div>
            <div className="form-group">
              <label>Chủ đề quan tâm</label>
              <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                <option value="Tư vấn đặt lịch">Tư vấn đặt lịch khám</option>
                <option value="Tư vấn dịch vụ">Dịch vụ khám &amp; xét nghiệm</option>
                <option value="Tư vấn quầy thuốc">Tư vấn quầy thuốc</option>
              </select>
            </div>
            <div className="form-group">
              <label>Nội dung *</label>
              <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Mô tả nhu cầu cần hỗ trợ..." required />
            </div>
            <button type="submit" className="btn btn-primary">
              <Send size={16} /> Gửi thông tin liên hệ
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
