export default function Logo({ className = "justify-content-center mb-2" }) {
  return (
    <div className={`logo-viajarg ${className}`}>
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <circle
          cx="20"
          cy="20"
          r="9"
          className="svg-sol-relleno svg-sol-borde"
        />
        <g className="svg-sol-rayos">
          <line x1="20" y1="2" x2="20" y2="8" />
          <line x1="20" y1="32" x2="20" y2="38" />
          <line x1="2" y1="20" x2="8" y2="20" />
          <line x1="32" y1="20" x2="38" y2="20" />
          <line x1="7" y1="7" x2="11" y2="11" />
          <line x1="29" y1="29" x2="33" y2="33" />
          <line x1="33" y1="7" x2="29" y2="11" />
          <line x1="11" y1="29" x2="7" y2="33" />
        </g>
      </svg>
      <span>
        Viaj<span className="logo-viajarg-sello">ARG</span>
      </span>
    </div>
  );
}
