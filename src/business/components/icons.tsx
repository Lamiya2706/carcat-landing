import type { SVGProps } from "react";

/** Line icons for the business panel (24×24 grid, currentColor). Decorative by default. */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const Svg = ({ size = 20, children, ...rest }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    {children}
  </svg>
);

export const CarIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11" />
    <path d="M3.5 13a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v3.5H3.5z" />
    <path d="M5.5 16.5v1.8M18.5 16.5v1.8M7 13.8h1.5M15.5 13.8H17" />
  </Svg>
);

export const WrenchIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14.7 6.3a4 4 0 0 0 5 5L12 19l-3 1 1-3z" />
    <path d="M4 4l6 6M3.5 7.5l4-4M6 14l-2.5 2.5a1.4 1.4 0 0 0 2 2L8 16" />
  </Svg>
);

export const ServicesIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 14.5V12l1.8-3.6A2 2 0 0 1 6.6 7.3h6.8a2 2 0 0 1 1.8 1.1L17 12h1.5a2 2 0 0 1 2 2v.5" />
    <path d="M3 14.5h10M6 14.5v1.5M7.5 12H4.6" />
    <path d="M15.5 15.5l2.2 2.2a1.5 1.5 0 0 0 2.1-2.1l-2.2-2.2" />
  </Svg>
);

export const CalendarIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M8 3v4M16 3v4M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" />
  </Svg>
);

export const HistoryIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
    <path d="M3.5 4v4h4M12 7.5V12l3 2" />
  </Svg>
);

export const ChatIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20.5 12a7.5 7.5 0 0 1-7.5 7.5H4.5l1.6-2.4A7.5 7.5 0 1 1 20.5 12z" />
    <path d="M9 10.5h6M9 13.5h4" />
  </Svg>
);

export const BellIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 1.5h-15z" />
    <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
  </Svg>
);

export const SettingsIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </Svg>
);

export const SupportIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <path d="M7.5 10a1.5 1.5 0 0 1 3 0c0 1.5-3 2-3 4h3M15.5 9l-2 3.5H17M15.5 11v4" />
  </Svg>
);

export const SearchIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </Svg>
);

export const ChevronRightIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 6l6 6-6 6" />
  </Svg>
);

export const ChevronLeftIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 18l-6-6 6-6" />
  </Svg>
);

export const CopyIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="8.5" y="8.5" width="12" height="12" rx="3" />
    <path d="M15.5 8.5V6.5a3 3 0 0 0-3-3h-6a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h2" />
  </Svg>
);

export const CheckIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
);

export const DragIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 9.5h14M5 14.5h14" />
  </Svg>
);

export const MenuIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);

export const CloseIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

export const EyeIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);

export const EyeOffIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.3 6.3C4.3 7.6 2.8 9.6 2 12c1 2.5 5 7 10 7 1.6 0 3.1-.4 4.4-1.1" />
  </Svg>
);

export const AlertIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16.5v.01" />
  </Svg>
);

export const ChevronDownIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 9l6 6 6-6" />
  </Svg>
);

export const ArrowLeftIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </Svg>
);

export const NoResultsIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7.5" />
    <path d="M21 21l-4.2-4.2M8.2 13.6a3.3 3.3 0 0 1 5.6 0M8.7 9.3h.01M13.3 9.3h.01" />
  </Svg>
);

export const MoreVerticalIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="18.5" r="1.2" fill="currentColor" stroke="none" />
  </Svg>
);

export const PlusIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

export const PencilIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16z" />
    <path d="M13.5 6.5l4 4" />
  </Svg>
);

export const TrashIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
  </Svg>
);

/** Calendar with day dots (Figma: date fields). */
export const DateIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M8 3v4M16 3v4M3.5 10h17" />
    <circle cx="8" cy="14" r=".9" fill="currentColor" stroke="none" />
    <circle cx="12" cy="14" r=".9" fill="currentColor" stroke="none" />
    <circle cx="16" cy="14" r=".9" fill="currentColor" stroke="none" />
    <circle cx="8" cy="17.3" r=".9" fill="currentColor" stroke="none" />
    <circle cx="12" cy="17.3" r=".9" fill="currentColor" stroke="none" />
  </Svg>
);

/** Speedometer (Figma: mileage fields). */
export const GaugeIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5.6 18.4a9 9 0 1 1 12.8 0" />
    <path d="M12 14l3.5-4" />
    <circle cx="12" cy="14.5" r="1.4" />
  </Svg>
);

/** Gear-stick pattern (Figma: transmission type). */
export const GearboxIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 5v14M12 5v14M18 5v7H6" />
  </Svg>
);

export const ChevronUpIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 15l6-6 6 6" />
  </Svg>
);

/** QR code (Figma: qr-code, Share QR code card). */
export const QrCodeIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5" />
    <path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 19.5h1M19.5 14v1.5" />
  </Svg>
);

/** Three connected dots (Figma: Share button). */
export const ShareIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1" />
  </Svg>
);

export const ProfileCircleIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="10" r="3" />
    <path d="M6.2 18.4a6.5 6.5 0 0 1 11.6 0" />
  </Svg>
);

export const GlobeIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  </Svg>
);

/** Speech bubble with dots and a small circle (Figma: App feedback). */
export const FeedbackIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14 3.5H8A5 5 0 0 0 3 8.5v6a5 5 0 0 0 5 5h.5l2.5 2 2.5-2h3a5 5 0 0 0 5-5V12" />
    <circle cx="18.5" cy="5.5" r="2.5" />
    <path d="M8 12h.01M12 12h.01M16 12h.01" />
  </Svg>
);

/** Speech bubble with a question mark (Figma: Support). */
export const SupportQuestionIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 3.5h8a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5h-3l-2.5 2-2.5-2H8a5 5 0 0 1-5-5v-6a5 5 0 0 1 5-5z" />
    <path d="M10 9.5a2 2 0 1 1 3 1.7c-.6.4-1 .9-1 1.6v.2M12 15.5h.01" />
  </Svg>
);

export const ShieldCheckIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3l7 2.8v5.4c0 4.4-2.9 8.1-7 9.8-4.1-1.7-7-5.4-7-9.8V5.8z" />
    <path d="M9 12l2 2 4-4" />
  </Svg>
);

/** Page with lines and a seal (Figma: Terms and conditions). */
export const TermsIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M17 11V6a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h4" />
    <path d="M8 8h5M8 12h3" />
    <circle cx="17" cy="16" r="2.5" />
    <path d="M15.8 18.3L15.5 21l1.5-.8 1.5.8-.3-2.7" />
  </Svg>
);

export const LogoutIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14 7V6a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3v-1" />
    <path d="M10 12h11M18 9l3 3-3 3" />
  </Svg>
);

/** Five-point star; pass fill="currentColor" for a chosen star. */
export const StarIcon = (p: IconProps) => (
  <Svg strokeWidth={1.4} {...p}>
    <path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />
  </Svg>
);

/** Picture with a plus (Figma: Upload media). */
export const ImageAddIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M13 3.5H8.5a5 5 0 0 0-5 5v7a5 5 0 0 0 5 5h7a5 5 0 0 0 5-5V11" />
    <circle cx="9" cy="9" r="1.7" />
    <path d="M4 18l4.5-3.5 3 2 3.5-3.5 5 4.5M18 2.5v6M15 5.5h6" />
  </Svg>
);

export const RefreshIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 11a8 8 0 0 0-14.6-4.5M4 13a8 8 0 0 0 14.6 4.5" />
    <path d="M4 3.5v4h4M20 20.5v-4h-4" />
  </Svg>
);

/** ⇅ for a column that can be sorted but isn't. */
export const SortIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m8 9 4-4 4 4M8 15l4 4 4-4" />
  </Svg>
);

/** "arrow-left" from the Figma icon set (Arrow · Linear). */
export const ArrowLeftLinearIcon = (p: IconProps) => (
  <Svg strokeWidth={1.5} {...p}>
    <path d="M15 19.92 8.48 13.4c-.77-.77-.77-2.03 0-2.8L15 4.08" />
  </Svg>
);
