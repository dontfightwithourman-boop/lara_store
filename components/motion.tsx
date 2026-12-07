/**
 * Animated SVG set. Every piece is decorative (aria-hidden) and driven by CSS
 * keyframes, so it stops entirely under prefers-reduced-motion.
 */

type Props = { className?: string };

/** Polling sweep: a radar arc rotating over a sensor grid. */
export function SensorSweep({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7fc8ff" stopOpacity="0" />
          <stop offset="100%" stopColor="#7fc8ff" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="46" stroke="currentColor" strokeOpacity="0.18" />
      <circle cx="60" cy="60" r="30" stroke="currentColor" strokeOpacity="0.14" />
      <circle cx="60" cy="60" r="14" stroke="currentColor" strokeOpacity="0.12" />
      <path d="M60 14v92M14 60h92" stroke="currentColor" strokeOpacity="0.08" />
      <g className="anim-sweep" style={{ transformOrigin: "60px 60px" }}>
        <path d="M60 60 L60 14 A46 46 0 0 1 96 32 Z" fill="url(#sweep)" />
        <line x1="60" y1="60" x2="60" y2="14" stroke="#7fc8ff" strokeOpacity="0.7" />
      </g>
      <circle cx="60" cy="60" r="2.4" fill="#f5b971" />
      <circle cx="82" cy="48" r="1.8" fill="#f5b971" className="anim-ping" />
      <circle cx="44" cy="78" r="1.8" fill="#ff8fb4" className="anim-ping anim-delay-3" />
    </svg>
  );
}

/** Twelve keycaps lighting in a diagonal wave. */
export function KeycapWave({ className = "" }: Props) {
  const keys = Array.from({ length: 15 });
  return (
    <svg viewBox="0 0 160 96" className={className} fill="none" aria-hidden="true">
      {keys.map((_, index) => {
        const col = index % 5;
        const row = Math.floor(index / 5);
        return (
          <g key={index} transform={`translate(${8 + col * 30} ${8 + row * 28})`}>
            <rect
              width="26"
              height="24"
              rx="3"
              stroke="currentColor"
              strokeOpacity="0.35"
              fill="currentColor"
              fillOpacity="0.04"
            />
            <rect
              className="anim-keycap"
              x="3"
              y="3"
              width="20"
              height="18"
              rx="2"
              fill={col === 0 ? "#ff8fb4" : col === 4 ? "#7fc8ff" : "#f5b971"}
              style={{ animationDelay: `${(col + row) * 0.16}s` }}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** Audio equaliser. */
export function Waveform({ className = "", bars = 22 }: Props & { bars?: number }) {
  return (
    <svg viewBox="0 0 220 80" className={className} fill="none" aria-hidden="true">
      {Array.from({ length: bars }).map((_, index) => {
        const x = 6 + index * ((220 - 12) / bars);
        return (
          <rect
            key={index}
            className="anim-eq"
            x={x}
            y="10"
            width="4"
            height="60"
            rx="2"
            fill={index % 7 === 0 ? "#ff8fb4" : index % 5 === 0 ? "#7fc8ff" : "#f5b971"}
            style={{
              animationDelay: `${(index % 9) * 0.11}s`,
              transformOrigin: "50% 50%",
            }}
          />
        );
      })}
    </svg>
  );
}

/** Aiming line drawn across a grid, with a moving dot. */
export function AimTrack({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 240 120" className={className} fill="none" aria-hidden="true">
      <path d="M0 40h240M0 80h240M60 0v120M120 0v120M180 0v120" stroke="currentColor" strokeOpacity="0.08" />
      <path
        className="anim-draw"
        d="M18 96C54 96 62 34 104 34s42 52 84 52 34-44 34-44"
        stroke="#7fc8ff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        className="anim-draw anim-delay-2"
        d="M18 104C60 104 70 58 112 58s46 34 88 34"
        stroke="#f5b971"
        strokeWidth="1.2"
        strokeDasharray="4 5"
        strokeOpacity="0.7"
      />
      <circle cx="222" cy="42" r="3" fill="#ff8fb4" className="anim-ping" />
    </svg>
  );
}

/** Ergonomics diagram: desk, screen and a neutral wrist line. */
export function PostureDiagram({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 260 150" className={className} fill="none" aria-hidden="true">
      <path d="M16 118h228" stroke="currentColor" strokeOpacity="0.35" />
      <rect x="150" y="36" width="76" height="48" rx="3" stroke="currentColor" strokeOpacity="0.45" />
      <path d="M188 84v26M170 110h36" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M188 36v-8" stroke="#7fc8ff" strokeWidth="1.4" strokeDasharray="3 4" />
      <path
        className="anim-draw"
        d="M40 118v-16h34v-8h26"
        stroke="#f5b971"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="94" r="3.2" fill="#f5b971" />
      <path d="M118 42h22M118 52h16" stroke="currentColor" strokeOpacity="0.3" />
      <path d="M118 62h26" stroke="#ff8fb4" strokeOpacity="0.8" strokeDasharray="3 4" />
    </svg>
  );
}

/** Latency ring used in spec callouts. */
export function LatencyRing({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
      <circle cx="50" cy="50" r="38" stroke="currentColor" strokeOpacity="0.16" />
      <circle
        cx="50"
        cy="50"
        r="38"
        stroke="#f5b971"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="70 170"
        className="anim-spin"
        style={{ transformOrigin: "50px 50px" }}
      />
      <circle cx="50" cy="50" r="24" stroke="currentColor" strokeOpacity="0.1" />
      <path d="M50 30v20l12 8" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.4" />
    </svg>
  );
}

/** Brand mark: a stationary core with two orbiting particles. */
export function OrbitMark({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 60 60" className={className} fill="none" aria-hidden="true">
      <circle cx="30" cy="30" r="25" stroke="currentColor" strokeOpacity="0.2" />
      <circle cx="30" cy="30" r="16" stroke="currentColor" strokeOpacity="0.12" />
      <g className="anim-spin-slow" style={{ transformOrigin: "30px 30px" }}>
        <circle cx="30" cy="5" r="2.4" fill="#7fc8ff" />
        <circle cx="30" cy="55" r="1.8" fill="#ff8fb4" />
      </g>
      <circle cx="30" cy="30" r="3.2" fill="#f5b971" />
    </svg>
  );
}

/** Downward scroll cue. */
export function ScrollCue({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 24 44" className={className} fill="none" aria-hidden="true">
      <rect x="9" y="2" width="6" height="14" rx="3" stroke="currentColor" strokeOpacity="0.35" />
      <circle cx="12" cy="7" r="1.6" fill="currentColor" className="anim-bob" />
      <path d="M12 24v12M8 32l4 4 4-4" stroke="currentColor" strokeOpacity="0.4" strokeLinecap="round" />
    </svg>
  );
}
