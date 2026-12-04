import { Check } from "lucide-react";

const STEPS = [
  { num: 1, title: "Chuyên khoa & Bác sĩ", desc: "Chọn chuyên khoa và bác sĩ" },
  { num: 2, title: "Ngày giờ & Dịch vụ", desc: "Chọn lịch trực và dịch vụ" },
  { num: 3, title: "Thông tin bệnh nhân", desc: "Nhập hoặc tra cứu hồ sơ" },
  { num: 4, title: "Xác nhận lịch khám", desc: "Kiểm tra & hoàn tất" }
];

export default function AppointmentStepper({ currentStep = 1 }) {
  return (
    <div className="stepper-bar">
      {STEPS.map((step) => {
        const isCompleted = step.num < currentStep;
        const isActive = step.num === currentStep;
        return (
          <div
            key={step.num}
            className={`stepper-item ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}
          >
            <div className="stepper-num">
              {isCompleted ? <Check size={16} /> : step.num}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.86rem", color: "#142B50" }}>{step.title}</div>
              <div style={{ fontSize: "0.75rem", color: "#64748B" }}>{step.desc}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
