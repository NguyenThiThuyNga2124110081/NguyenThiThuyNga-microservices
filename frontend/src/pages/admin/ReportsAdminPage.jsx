import { useEffect, useState } from "react";
import { BarChart3, CalendarCheck, DollarSign, Pill, Stethoscope, Users } from "lucide-react";
import { billingService } from "../../services/billingService";
import { appointmentService } from "../../services/appointmentService";
import { examinationService } from "../../services/examinationService";
import { patientService } from "../../services/patientService";
import { pharmacyService } from "../../services/pharmacyService";
import { formatCurrency } from "../../utils/formatters";
import LoadingSpinner from "../../components/LoadingSpinner";

export default function ReportsAdminPage() {
  const [period, setPeriod] = useState("DAY");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    revenue: { totalRevenue: 0, clinicRevenue: 0, pharmacyRevenue: 0, unpaidAmount: 0, totalInvoices: 0, paidInvoices: 0, unpaidInvoices: 0, timelineBreakdown: [] },
    patients: 0,
    appointments: 0,
    examinations: 0,
    alerts: { lowStockMedicines: [], expiringMedicines: [], expiredMedicines: [] }
  });

  async function loadReports() {
    setLoading(true);
    try {
      const [revRes, patRes, appRes, exRes, alRes] = await Promise.allSettled([
        billingService.getStatistics({ period, fromDate: fromDate || undefined, toDate: toDate || undefined }),
        patientService.getAll(),
        appointmentService.getAll(),
        examinationService.getAll(),
        pharmacyService.getAlerts(20, 90)
      ]);
      setStats({
        revenue: revRes.status === "fulfilled" ? revRes.value : stats.revenue,
        patients: patRes.status === "fulfilled" ? patRes.value.length : 0,
        appointments: appRes.status === "fulfilled" ? appRes.value.length : 0,
        examinations: exRes.status === "fulfilled" ? exRes.value.length : 0,
        alerts: alRes.status === "fulfilled" ? alRes.value : { lowStockMedicines: [], expiringMedicines: [], expiredMedicines: [] }
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, [period]);

  const maxRev = Math.max(...(stats.revenue.timelineBreakdown || []).map((x) => Number(x.revenue || 0)), 1);

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 18 }}>
        <div>
          <h2 style={{ fontSize: "1.45rem", color: "#142B50" }}>Báo cáo &amp; Thống kê Phòng khám</h2>
          <p style={{ color: "#64748B", fontSize: "0.9rem" }}>
            Số liệu tổng hợp thực tế từ Bệnh nhân, Lịch hẹn, Khám bệnh, Quầy thuốc và Doanh thu hóa đơn
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} style={{ width: 140 }}>
            <option value="DAY">Theo ngày</option>
            <option value="MONTH">Theo tháng</option>
            <option value="YEAR">Theo năm</option>
          </select>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          <button type="button" className="btn btn-primary btn-sm" onClick={loadReports}>Lọc báo cáo</button>
        </div>
      </div>

      {loading ? <LoadingSpinner text="Đang tổng hợp báo cáo..." /> : (
        <>
          <div className="admin-stat-grid" style={{ marginBottom: 22 }}>
            <div className="admin-stat-card">
              <div className="admin-stat-icon" style={{ color: "#16A34A" }}><DollarSign size={22} /></div>
              <div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#142B50" }}>{formatCurrency(stats.revenue.totalRevenue)}</div>
                <div style={{ fontSize: "0.84rem", fontWeight: 700 }}>Tổng doanh thu đã thu</div>
                <div style={{ fontSize: "0.74rem", color: "#64748B" }}>{stats.revenue.paidInvoices}/{stats.revenue.totalInvoices} hóa đơn đã thu</div>
              </div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-icon" style={{ color: "#2563EB" }}><Stethoscope size={22} /></div>
              <div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#142B50" }}>{formatCurrency(stats.revenue.clinicRevenue)}</div>
                <div style={{ fontSize: "0.84rem", fontWeight: 700 }}>Doanh thu khám bệnh</div>
                <div style={{ fontSize: "0.74rem", color: "#64748B" }}>{stats.examinations} lượt khám bệnh</div>
              </div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-icon" style={{ color: "#0EA5E9" }}><Pill size={22} /></div>
              <div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#142B50" }}>{formatCurrency(stats.revenue.pharmacyRevenue)}</div>
                <div style={{ fontSize: "0.84rem", fontWeight: 700 }}>Doanh thu bán thuốc</div>
                <div style={{ fontSize: "0.74rem", color: "#64748B" }}>Cấp phát tại quầy thuốc</div>
              </div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-icon" style={{ color: "#D97706" }}><CalendarCheck size={22} /></div>
              <div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#142B50" }}>{stats.appointments}</div>
                <div style={{ fontSize: "0.84rem", fontWeight: 700 }}>Lịch hẹn khám</div>
                <div style={{ fontSize: "0.74rem", color: "#64748B" }}>{stats.patients} bệnh nhân hồ sơ</div>
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <BarChart3 size={18} color="#2563EB" /> Biểu đồ doanh thu theo kỳ ({period})
              </h3>
              {(stats.revenue.timelineBreakdown || []).length === 0 ? (
                <p style={{ color: "#64748B" }}>Chưa có dữ liệu hóa đơn đã thanh toán trong khoảng thời gian đã chọn.</p>
              ) : (
                <div style={{ display: "grid", gap: 10 }}>
                  {stats.revenue.timelineBreakdown.map((item) => {
                    const pct = Math.max(8, Math.round((Number(item.revenue || 0) / maxRev) * 100));
                    return (
                      <div key={item.label}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", marginBottom: 4 }}>
                          <strong>{item.label}</strong>
                          <span>{formatCurrency(item.revenue)}</span>
                        </div>
                        <div style={{ height: 10, background: "#E8F3FF", borderRadius: 999, overflow: "hidden" }}>
                          <div style={{ width: `${pct}%`, height: "100%", background: "#2563EB" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="card">
              <h3 style={{ fontSize: "1.05rem", color: "#142B50", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <Users size={18} color="#D97706" /> Thống kê cảnh báo kho thuốc
              </h3>
              <p style={{ fontSize: "0.88rem", marginBottom: 8 }}>
                Thuốc sắp hết hàng (&le; 20): <strong>{stats.alerts.lowStockMedicines?.length || 0}</strong> mặt hàng
              </p>
              <p style={{ fontSize: "0.88rem", marginBottom: 12 }}>
                Thuốc sắp hết hạn (90 ngày tới) / đã hết hạn: <strong>{(stats.alerts.expiringMedicines?.length || 0) + (stats.alerts.expiredMedicines?.length || 0)}</strong> mặt hàng
              </p>
              {stats.alerts.lowStockMedicines?.map((m) => (
                <div key={`low-${m.id}`} style={{ padding: "8px 10px", background: "#FFFBEB", borderRadius: 8, marginBottom: 6, fontSize: "0.84rem" }}>
                  • {m.name}: còn <strong>{m.stockQuantity}</strong> {m.unit}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
