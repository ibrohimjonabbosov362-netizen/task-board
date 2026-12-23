export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#16263f" />
      <rect x="6" y="7" width="5" height="18" rx="2" fill="#5b8def" />
      <rect x="13.5" y="7" width="5" height="12" rx="2" fill="#f0a020" />
      <rect x="21" y="7" width="5" height="8" rx="2" fill="#26a97a" />
    </svg>
  )
}
