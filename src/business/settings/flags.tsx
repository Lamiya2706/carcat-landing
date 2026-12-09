/** Small round flags for the Language list (20px). Drawn inline so they stay sharp and need no requests. */
const Round = ({ children, label }: { children: React.ReactNode; label: string }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" role="img" aria-label={label} style={{ borderRadius: 6, flexShrink: 0 }}>
    <title>{label}</title>
    {children}
  </svg>
);

export const FlagAz = () => (
  <Round label="Azərbaycan">
    <rect width="20" height="6.67" fill="#00B5E2" />
    <rect y="6.67" width="20" height="6.67" fill="#EF3340" />
    <rect y="13.33" width="20" height="6.67" fill="#509E2F" />
    <circle cx="9.3" cy="10" r="2.1" fill="#fff" />
    <circle cx="9.9" cy="10" r="1.7" fill="#EF3340" />
    <path d="M12.3 9.1l.3.6.6-.2-.3.6.5.4-.6.1v.6l-.5-.4-.5.4v-.6l-.6-.1.5-.4-.3-.6.6.2z" fill="#fff" />
  </Round>
);

export const FlagGb = () => (
  <Round label="United Kingdom">
    <rect width="20" height="20" fill="#012169" />
    <path d="M0 0l20 20M20 0L0 20" stroke="#fff" strokeWidth="4" />
    <path d="M0 0l20 20M20 0L0 20" stroke="#C8102E" strokeWidth="1.6" />
    <path d="M10 0v20M0 10h20" stroke="#fff" strokeWidth="6" />
    <path d="M10 0v20M0 10h20" stroke="#C8102E" strokeWidth="3.4" />
  </Round>
);

export const FlagRu = () => (
  <Round label="Россия">
    <rect width="20" height="6.67" fill="#fff" />
    <rect y="6.67" width="20" height="6.67" fill="#0039A6" />
    <rect y="13.33" width="20" height="6.67" fill="#D52B1E" />
    <rect width="20" height="20" fill="none" stroke="#E4E4E4" strokeWidth="1" />
  </Round>
);
