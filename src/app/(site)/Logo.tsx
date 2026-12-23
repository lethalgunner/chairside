/** KS's mark: a C with a smile and a spark. */
export default function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="4" y="4" width="72" height="72" rx="18" fill="#06281E" stroke="#10B981" strokeWidth="3" />
      <path d="M53 23.5C48.2 19.3 41.8 17 35 17C21.7452 17 11 27.2975 11 40C11 52.7025 21.7452 63 35 63C43.2 63 50.4 59.1 54.8 53" stroke="#10B981" strokeWidth="8.5" strokeLinecap="round" />
      <path d="M25 35L32.5 47.5C34.1 50.1 37.3 51.2 40.3 50.2L54 45.5" stroke="#ECFDF5" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M58 14C58 20.2 61.8 24 68 24C61.8 24 58 27.8 58 34C58 27.8 54.2 24 48 24C54.2 24 58 20.2 58 14Z" fill="#FBBF24" />
    </svg>
  );
}
