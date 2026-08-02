import { type ReactNode, type ButtonHTMLAttributes, useState } from "react";

// 1. تمت إضافة 'success' هنا
type Variant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "outline"
  | "success";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  loading?: boolean;
  children?: ReactNode;
}

const base: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  fontFamily: "inherit",
  fontWeight: 500,
  border: "none",
  cursor: "pointer",
  transition: "all 0.15s ease",
  outline: "none",
  whiteSpace: "nowrap",
  userSelect: "none",
};

const variants: Record<
  Variant,
  { normal: React.CSSProperties; hover: React.CSSProperties }
> = {
  primary: {
    normal: {
      background: "#2AA6E8",
      color: "#fff",
      border: "1px solid #2AA6E8",
    },
    hover: { background: "#1A8FCC", border: "1px solid #1A8FCC" },
  },
  secondary: {
    normal: {
      background: "#0E2A3D",
      color: "#fff",
      border: "1px solid #0E2A3D",
    },
    hover: { background: "#0A1F2E", border: "1px solid #0A1F2E" },
  },
  ghost: {
    normal: {
      background: "transparent",
      color: "#5A7184",
      border: "1px solid transparent",
    },
    hover: {
      background: "#F0F4F8",
      color: "#0E2A3D",
      border: "1px solid transparent",
    },
  },
  danger: {
    normal: {
      background: "#FEE2E2",
      color: "#991B1B",
      border: "1px solid #FECACA",
    },
    hover: {
      background: "#FEE2E2",
      color: "#7F1D1D",
      border: "1px solid #FCA5A5",
    },
  },
  outline: {
    normal: {
      background: "transparent",
      color: "#0E2A3D",
      border: "1px solid #E2E8EF",
    },
    hover: {
      background: "#F7F9FB",
      color: "#0E2A3D",
      border: "1px solid #CBD5E1",
    },
  },
  // 2. تم إضافة تنسيق ألوان الـ success الأخضر هنا (العادي وعند تمرير الماوس)
  success: {
    normal: {
      background: "#22C55E",
      color: "#fff",
      border: "1px solid #22C55E",
    },
    hover: { background: "#16A34A", border: "#16A34A" },
  },
};

const sizes: Record<Size, React.CSSProperties> = {
  sm: { fontSize: 12, padding: "5px 12px", borderRadius: 6, height: 30 },
  md: { fontSize: 13.5, padding: "7px 16px", borderRadius: 8, height: 36 },
  lg: { fontSize: 15, padding: "10px 22px", borderRadius: 10, height: 44 },
};

export default function Button({
  variant = "primary",
  size = "md",
  icon,
  loading,
  children,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const [hovered, setHovered] = useState(false);
  const v = variants[variant];
  const s = sizes[size];
  const isDisabled = disabled || loading;

  return (
    <button
      {...rest}
      disabled={isDisabled}
      onMouseEnter={(e) => {
        setHovered(true);
        rest.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        rest.onMouseLeave?.(e);
      }}
      style={{
        ...base,
        ...s,
        ...v.normal,
        ...(hovered && !isDisabled ? v.hover : {}),
        opacity: isDisabled ? 0.55 : 1,
        cursor: isDisabled ? "not-allowed" : "pointer",
        ...style,
      }}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

function Spinner() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      style={{ animation: "spin 0.7s linear infinite" }}
    >
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <circle
        cx="7"
        cy="7"
        r="5.5"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="2"
      />
      <path
        d="M7 1.5A5.5 5.5 0 0112.5 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
