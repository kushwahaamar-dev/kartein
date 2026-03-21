/**
 * Kartein logo — isometric nested cube / vault icon.
 * Faithful SVG recreation of the brand mark: an outer isometric cube
 * with a rectangular cutout revealing a smaller inner cube, plus
 * bottom structural bars. Black/gray/white tonal palette.
 */
export function KarteinLogo({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Kartein logo"
    >
      {/* ── OUTER CUBE ── */}
      {/* Top face */}
      <polygon points="100,10 180,50 100,90 20,50" fill="#b0b0b0" />
      {/* Top face left darker half */}
      <polygon points="100,10 100,90 20,50" fill="#c8c8c8" />
      {/* Top face right half */}
      <polygon points="100,10 180,50 100,90" fill="#a0a0a0" />

      {/* Left face */}
      <polygon points="20,50 100,90 100,180 20,140" fill="#1a1a1a" />
      {/* Right face */}
      <polygon points="180,50 100,90 100,180 180,140" fill="#888888" />

      {/* ── INNER CUTOUT (hole in the cube) ── */}
      {/* Top of hole */}
      <polygon points="100,40 145,60 100,80 55,60" fill="#ffffff" />
      {/* Left wall of hole */}
      <polygon points="55,60 100,80 100,130 55,110" fill="#f5f5f5" />
      {/* Right wall of hole */}
      <polygon points="145,60 100,80 100,130 145,110" fill="#e8e8e8" />

      {/* ── INNER CUBE (inside the hole) ── */}
      {/* Top face */}
      <polygon points="100,55 122,66 100,77 78,66" fill="#999999" />
      {/* Left face */}
      <polygon points="78,66 100,77 100,105 78,94" fill="#444444" />
      {/* Right face */}
      <polygon points="122,66 100,77 100,105 122,94" fill="#666666" />

      {/* ── BOTTOM STRUCTURAL BARS ── */}
      {/* Left bar */}
      <polygon points="20,110 55,128 55,170 20,152" fill="#1a1a1a" />
      <polygon points="55,128 100,148 100,190 55,170" fill="#333333" />
      {/* Right bar */}
      <polygon points="180,110 145,128 145,170 180,152" fill="#bbbbbb" />
      <polygon points="145,128 100,148 100,190 145,170" fill="#999999" />

      {/* ── EDGE HIGHLIGHTS ── */}
      {/* Top cube edge */}
      <line x1="100" y1="10" x2="180" y2="50" stroke="#2a2a2a" strokeWidth="1.5" />
      <line x1="100" y1="10" x2="20" y2="50" stroke="#2a2a2a" strokeWidth="1.5" />
      <line x1="100" y1="90" x2="180" y2="50" stroke="#2a2a2a" strokeWidth="1.5" />
      <line x1="100" y1="90" x2="20" y2="50" stroke="#2a2a2a" strokeWidth="1.5" />
      {/* Vertical edges */}
      <line x1="20" y1="50" x2="20" y2="140" stroke="#0a0a0a" strokeWidth="1.5" />
      <line x1="180" y1="50" x2="180" y2="140" stroke="#555" strokeWidth="1" />
      <line x1="100" y1="90" x2="100" y2="180" stroke="#333" strokeWidth="0.5" />
    </svg>
  );
}
