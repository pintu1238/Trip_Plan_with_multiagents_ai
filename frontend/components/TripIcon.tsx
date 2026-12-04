import type { ReactNode, SVGProps } from "react";

export type TripIconName =
  | "spark"
  | "plane"
  | "bolt"
  | "cloud"
  | "map-pin"
  | "heart"
  | "heart-solid"
  | "star"
  | "star-solid"
  | "x"
  | "check"
  | "globe"
  | "calendar"
  | "utensils"
  | "compass"
  | "lock"
  | "mail"
  | "phone"
  | "location";

type TripIconProps = {
  name: TripIconName;
  size?: number;
  className?: string;
} & Pick<SVGProps<SVGSVGElement>, "aria-hidden" | "aria-label">;

export default function TripIcon({
  name,
  size = 18,
  className = "",
  ...a11y
}: TripIconProps) {
  const cn = `trip-icon trip-icon--${name}${className ? ` ${className}` : ""}`;
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    className: cn,
    ...a11y,
  };

  switch (name) {
    case "spark":
      return (
        <svg {...common} fill="currentColor" stroke="none">
          <path d="M12 2l1.4 5.2L19 9l-5.6 1.8L12 16l-1.4-5.2L5 9l5.6-1.8L12 2zm6 10l.9 3.4L22 16l-3.1 1-1 3.1-1-3.1L14 16l3.1-.6L18 12zm-12 0l.9 3.4L10 16l-3.1 1-1 3.1-1-3.1L2 16l3.1-.6L6 12z" />
        </svg>
      );
    case "heart-solid":
      return (
        <svg {...common} fill="currentColor" stroke="none">
          <path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11z" />
        </svg>
      );
    case "star-solid":
      return (
        <svg {...common} fill="currentColor" stroke="none">
          <path d="M12 2l2.9 6.9 7.5.6-5.7 4.8 1.8 7.3L12 18.8 5.5 21.6l1.8-7.3L1.6 9.5l7.5-.6L12 2z" />
        </svg>
      );
    default:
      break;
  }

  const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const paths: Record<Exclude<TripIconName, "spark" | "heart-solid" | "star-solid">, ReactNode> = {
    plane: (
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    ),
    bolt: (
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
    ),
    cloud: (
      <>
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </>
    ),
    "map-pin": (
      <>
        <path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    heart: <path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11z" />,
    star: <path d="M12 2l2.9 6.9 7.5.6-5.7 4.8 1.8 7.3L12 18.8 5.5 21.6l1.8-7.3L1.6 9.5l7.5-.6L12 2z" />,
    x: (
      <>
        <path d="M18 6 6 18M6 6l12 12" />
      </>
    ),
    check: <path d="M5 12.5 9.5 17 19 7" />,
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
      </>
    ),
    calendar: (
      <>
        <rect x="4" y="5" width="16" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M4 11h16" />
      </>
    ),
    utensils: (
      <>
        <path d="M5 3v8a3 3 0 0 0 6 0V3M8 11v10M17 3v5a4 4 0 0 0 0 8v7" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m16 8-4.5 9-2-4.5L8 10l4.5 2.5L16 8z" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 1 1 8 0v3" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    phone: <path d="M6.5 4h2l1.5 5-2 1.5a11 11 0 0 0 5 5L14.5 13 19 14.5V17a2 2 0 0 1-2 2A14 14 0 0 1 4 6.5 2 2 0 0 1 6.5 4z" />,
    location: (
      <>
        <path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  };

  const key = name as Exclude<TripIconName, "spark" | "heart-solid" | "star-solid">;
  return (
    <svg {...common} {...stroke}>
      {paths[key]}
    </svg>
  );
}