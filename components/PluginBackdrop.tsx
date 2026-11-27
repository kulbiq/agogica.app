import styles from "./PluginBackdrop.module.css";

const KNOBS = [360, 470, 580, 690, 800];
const TICKS = Array.from({ length: 11 }, (_, i) => -135 + i * 27);

/**
 * A faint plugin rack drawn behind the DAW section: rack ears with screws, VST3 and AU plates,
 * rotary knobs, a fader and a level meter. Decoration only (aria-hidden); the knobs and the fader
 * drift slowly, the "breathes rather than ticks" motion of the brand.
 */
export default function PluginBackdrop() {
  return (
    <svg className={styles.backdrop} viewBox="0 0 1200 320" fill="none" stroke="currentColor" aria-hidden="true" focusable="false">
      <rect x="40" y="40" width="1120" height="240" rx="6" strokeWidth="1.5" />
      <rect x="64" y="64" width="1072" height="192" rx="3" strokeWidth="1" strokeDasharray="2 6" />
      {[
        [58, 58],
        [1142, 58],
        [58, 262],
        [1142, 262],
      ].map(([x, y]) => (
        <g key={`${x}${y}`} strokeWidth="1.2">
          <circle cx={x} cy={y} r="7" />
          <path d={`M${x - 4} ${y}h8`} />
        </g>
      ))}

      <g className={styles.plate}>
        <rect x="100" y="110" width="150" height="100" rx="3" strokeWidth="1.2" />
        <text x="175" y="170" textAnchor="middle">VST3</text>
      </g>
      <g className={styles.plate}>
        <rect x="960" y="110" width="150" height="100" rx="3" strokeWidth="1.2" />
        <text x="1035" y="170" textAnchor="middle">AU</text>
      </g>

      {KNOBS.map((x, i) => (
        <g key={x} strokeWidth="1.2">
          {TICKS.map((a) => (
            <path key={a} d="M0 -46v-7" transform={`translate(${x} 160) rotate(${a})`} />
          ))}
          <circle cx={x} cy="160" r="36" />
          <circle cx={x} cy="160" r="27" strokeWidth="0.8" />
          <g className={styles.knob} style={{ animationDelay: `${-i * 1.7}s`, transformOrigin: `${x}px 160px` }}>
            <path d={`M${x} 160v-24`} strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      ))}

      <g strokeWidth="1.2">
        <path d="M890 92v136" />
        {[92, 126, 160, 194, 228].map((y) => (
          <path key={y} d={`M880 ${y}h-8`} />
        ))}
        <rect className={styles.fader} x="876" y="150" width="28" height="18" rx="2" />
      </g>

      <g strokeWidth="1">
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} className={styles.led} x="926" y={226 - i * 11} width="14" height="7" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
      </g>
    </svg>
  );
}
