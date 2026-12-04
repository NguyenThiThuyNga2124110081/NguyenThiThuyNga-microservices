export default function MedicareLogo({ size = 40, darkText = true }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mcHeartGrad" x1="6" y1="8" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <path
          d="M24 41.5C24 41.5 7 30.8 7 18.6C7 12.8 11.4 8.5 16.8 8.5C20 8.5 22.7 10.1 24 12.4C25.3 10.1 28 8.5 31.2 8.5C36.6 8.5 41 12.8 41 18.6C41 30.8 24 41.5 24 41.5Z"
          fill="#E8F3FF"
          stroke="url(#mcHeartGrad)"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M24 17V29M18 23H30"
          stroke="#2563EB"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>

      <div>
        <div
          style={{
            fontSize: "1.22rem",
            fontWeight: 800,
            color: darkText ? "#142B50" : "#FFFFFF",
            lineHeight: 1.1,
            letterSpacing: "-0.01em"
          }}
        >
          MediCare
        </div>
        <div
          style={{
            fontSize: "0.73rem",
            color: darkText ? "#2563EB" : "#93C5FD",
            fontWeight: 600
          }}
        >
          Phòng khám &amp; Quầy thuốc
        </div>
      </div>
    </div>
  );
}
