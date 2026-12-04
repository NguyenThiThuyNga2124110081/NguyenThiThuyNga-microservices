import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Droplets,
  Ear,
  Eye,
  HeartPulse,
  Smile,
  Sparkles,
  Stethoscope,
  Wind
} from "lucide-react";

const ICON_MAP = {
  HeartPulse,
  heart: HeartPulse,
  Sparkles,
  sparkles: Sparkles,
  Activity,
  activity: Activity,
  Baby,
  baby: Baby,
  Ear,
  ear: Ear,
  Wind,
  wind: Wind,
  Droplets,
  droplets: Droplets,
  Brain,
  brain: Brain,
  Smile,
  smile: Smile,
  Bone,
  bone: Bone,
  Eye,
  eye: Eye,
  stethoscope: Stethoscope
};

export function getSpecialtyIcon(iconName) {
  return ICON_MAP[iconName] || Stethoscope;
}

export default function SpecialtyCard({ specialty }) {
  const IconComp = getSpecialtyIcon(specialty.iconName);

  return (
    <div className="specialty-card" style={{ padding: 20 }}>
      <div>
        <div
          style={{
            width: 50,
            height: 50,
            borderRadius: 13,
            background: "#E8F3FF",
            color: "#2563EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 12
          }}
        >
          <IconComp size={24} />
        </div>
        <h3 style={{ fontSize: "1.02rem", fontWeight: 700, color: "#142B50", marginBottom: 6 }}>
          {specialty.name}
        </h3>
        <p style={{ fontSize: "0.85rem", color: "#64748B", marginBottom: 14 }}>
          {specialty.description || "Khám, tư vấn và điều trị chuyên sâu."}
        </p>
      </div>

      <Link
        to={`/doctors?specialty=${encodeURIComponent(specialty.name)}`}
        style={{ color: "#2563EB", fontWeight: 600, fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: 6 }}
      >
        <span>Xem bác sĩ chuyên khoa</span>
        <ArrowRight size={15} />
      </Link>
    </div>
  );
}
