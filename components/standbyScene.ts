/**
 * standbyScene – the ambient canvas animation + intro reveal for the Standby
 * screen. Ported verbatim from the Claude Design prototype ("Agogica STANDBY").
 *
 * Everything is self-eased and driven from a single requestAnimationFrame loop
 * (no CSS transitions / WAAPI) so the motion "breathes rather than ticks".
 */

export type StandbyAnimation =
  | "Ictus Rings"
  | "Levare Pendulum"
  | "Pulse Network"
  | "Breathing Wave";

export interface StandbyConfig {
  /** Which ambient concept to render. Design default: "Ictus Rings". */
  animation?: StandbyAnimation;
  /** When true, the live pulse is tinted with `accentColor`. Default: false. */
  accent?: boolean;
  /** Accent colour used only on the live pulse. Default: Signal Amber. */
  accentColor?: string;
}

export interface StandbySceneTargets {
  canvas: HTMLCanvasElement;
  /** The copy block – faded up during the intro. */
  content: HTMLElement;
  /** The right panel – narrows from full-width to half during the intro. */
  right: HTMLElement;
}

const INK_FALLBACK = "15,23,42";

// ---- Easing & periodic helpers ----
const easeOut = (x: number) => 1 - Math.pow(1 - x, 2.2);
const easeInOut = (x: number) =>
  x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const breath = (t: number, p: number) => {
  const ph = (t % p) / p;
  return (1 - Math.cos(ph * Math.PI * 2)) / 2;
};

/** Signal Amber as a last resort when the token can't be read (the canvas can't use CSS vars). */
const ACCENT_FALLBACK = "#C2772E";

function hexToRgb(hex: string): string {
  const h = (hex || ACCENT_FALLBACK).replace("#", "");
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(f, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}
function mix(a: string, b: string, f: number): string {
  const A = a.split(",").map(Number);
  const B = b.split(",").map(Number);
  return A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(",");
}

/**
 * Mounts the scene. Returns a cleanup function that cancels the loop and
 * detaches all listeners – call it from the effect's teardown.
 */
export function startStandbyScene(
  { canvas, content, right }: StandbySceneTargets,
  config: StandbyConfig = {},
): () => void {
  const cfg: Required<StandbyConfig> = {
    animation: config.animation ?? "Ictus Rings",
    accent: config.accent ?? false,
    // The accent comes from the --signal-amber token unless a scene config overrides it.
    accentColor: config.accentColor ?? (getComputedStyle(canvas).getPropertyValue("--signal-amber").trim() || ACCENT_FALLBACK),
  };

  const ctx = canvas.getContext("2d");
  const panel = canvas.parentElement;
  if (!ctx || !panel) return () => {};

  // Canvas ink follows the theme: read the `--ink-rgb` triplet from CSS and
  // refresh it whenever the OS/browser colour scheme flips or the header's toggle picks one.
  const readInk = () =>
    getComputedStyle(canvas).getPropertyValue("--ink-rgb").trim() || INK_FALLBACK;
  let INK = readInk();
  const themeMql = window.matchMedia("(prefers-color-scheme: dark)");
  const onTheme = () => {
    INK = readInk();
  };
  themeMql.addEventListener("change", onTheme);
  window.addEventListener("ag-theme", onTheme);

  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };
  let W = 0;
  let H = 0;
  let dt = 0.016;
  let lastNow = 0;
  const t0 = performance.now();
  const desktopIntro = window.innerWidth > 880;

  // Per-concept mutable state
  let penAng: number | null = null;
  let trail: [number, number][] | null = null;
  let ringPhase: number | null = null;
  let nodeBase: [number, number][] | null = null;
  let edges: [number, number][] | null = null;

  function resize() {
    const r = panel!.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(panel);

  const onMove = (e: MouseEvent) => {
    const r = panel.getBoundingClientRect();
    pointer.tx = (e.clientX - r.left) / r.width;
    pointer.ty = (e.clientY - r.top) / r.height;
    pointer.active = true;
  };
  const onLeave = () => {
    pointer.active = false;
    pointer.tx = 0.5;
    pointer.ty = 0.5;
  };
  panel.addEventListener("mousemove", onMove);
  panel.addEventListener("mouseleave", onLeave);

  // Snap to the correct final layout when crossing the desktop/mobile breakpoint.
  // The time-based intro only runs for the width at mount, so without this a
  // resize across 880px (e.g. mobile → desktop) would leave the copy at its base
  // opacity:0 and the panel full-width (canvas hidden).
  const wideMql = window.matchMedia("(min-width: 881px)");
  const applyMode = (isWide: boolean) => {
    content.style.opacity = "1";
    content.style.transform = "none";
    right.style.flexBasis = isWide ? "50%" : ""; // "" → let CSS control on mobile
    right.dataset.introDone = "";
  };
  const onWidthChange = (e: MediaQueryListEvent) => applyMode(e.matches);
  wideMql.addEventListener("change", onWidthChange);

  // ---- Intro reveal: copy fades up, then the panel narrows to half ----
  function applyIntro(t: number) {
    // On mobile the reveal is a CSS fade-in (.content animation); leave it alone.
    if (!desktopIntro) return;
    const f = Math.min(1, t / 1.0);
    const e = easeOut(f);
    content.style.opacity = e.toFixed(3);
    content.style.transform = `translateY(${((1 - e) * 10).toFixed(2)}px)`;

    const s = Math.min(1, Math.max(0, (t - 1.15) / 1.45));
    right.style.flexBasis = `${(100 - 50 * easeInOut(s)).toFixed(2)}%`;
    // Signals CSS (e.g. the top-row controls) that the reveal has finished.
    if (s === 1) right.dataset.introDone = "";
  }

  // ---- Concepts ----
  function drawRings(t: number) {
    const cx = W * 0.5 + (pointer.x - 0.5) * W * 0.1;
    const cy = H * 0.52 + (pointer.y - 0.5) * H * 0.1;
    const warm = easeInOut(Math.min(1, t / 7.0));
    const base = Math.min(W, H) * 0.46 * (0.18 + 0.82 * warm);
    if (ringPhase == null) ringPhase = 0;
    ringPhase += (dt / 8.0) * warm;
    const N = 4;
    for (let i = 0; i < N; i++) {
      const frac = (ringPhase + i / N) % 1;
      const r = base * easeOut(frac);
      const alpha = (1 - frac) * 0.42 * (0.35 + 0.65 * warm);
      const lead = frac < 0.12;
      ctx!.beginPath();
      ctx!.arc(cx, cy, r, 0, Math.PI * 2);
      ctx!.strokeStyle = `rgba(${INK},${lead ? alpha + 0.1 : alpha})`;
      ctx!.lineWidth = lead ? 1.5 : 1;
      ctx!.stroke();
    }
    ctx!.strokeStyle = `rgba(${INK},${0.05 * warm})`;
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.moveTo(cx - base, cy);
    ctx!.lineTo(cx + base, cy);
    ctx!.stroke();
    ctx!.beginPath();
    ctx!.moveTo(cx, cy - base);
    ctx!.lineTo(cx, cy + base);
    ctx!.stroke();
    const b = breath(t, 5.2);
    ctx!.beginPath();
    ctx!.arc(cx, cy, 5 + b * 4, 0, Math.PI * 2);
    ctx!.fillStyle = `rgba(${INK},${0.55 + 0.35 * warm})`;
    ctx!.fill();
    ctx!.beginPath();
    ctx!.arc(cx, cy, 13 + b * 16, 0, Math.PI * 2);
    ctx!.strokeStyle = `rgba(${INK},${0.22 * (1 - b) * warm})`;
    ctx!.lineWidth = 1;
    ctx!.stroke();
  }

  function drawPendulum(t: number, acc: string) {
    const pivotX = W * 0.5;
    const pivotY = H * 0.16;
    const L = Math.min(H * 0.56, W * 0.62);
    const T = 2.8 + 0.6 * Math.sin(t * 0.25);
    const baseA = ((16 + 5 * Math.sin(t * 0.15)) * Math.PI) / 180;
    const lean = (pointer.x - 0.5) * 0.3;
    const targetAng = baseA * Math.cos((t * 2 * Math.PI) / T) + lean;
    if (penAng == null) penAng = targetAng;
    const maxStep = 1.7 * dt;
    let d = targetAng - penAng;
    d = Math.max(-maxStep, Math.min(maxStep, d));
    penAng += d;
    const ang = penAng;
    const bx = pivotX + L * Math.sin(ang);
    const by = pivotY + L * Math.cos(ang);
    const span = baseA + Math.abs(lean);
    ctx!.setLineDash([2, 6]);
    ctx!.beginPath();
    ctx!.arc(pivotX, pivotY, L, Math.PI / 2 - span, Math.PI / 2 + span);
    ctx!.strokeStyle = `rgba(${INK},0.12)`;
    ctx!.lineWidth = 1;
    ctx!.stroke();
    ctx!.setLineDash([]);
    ctx!.beginPath();
    ctx!.moveTo(pivotX, pivotY);
    ctx!.lineTo(pivotX, pivotY + L);
    ctx!.strokeStyle = `rgba(${INK},0.06)`;
    ctx!.lineWidth = 1;
    ctx!.stroke();
    const vel = Math.abs(Math.sin((t * 2 * Math.PI) / T));
    const glow = Math.pow(1 - vel, 3);
    if (!trail) trail = [];
    trail.push([bx, by]);
    if (trail.length > 28) trail.shift();
    const tn = trail.length;
    for (let i = 0; i < tn; i++) {
      const f = i / tn;
      ctx!.beginPath();
      ctx!.arc(trail[i][0], trail[i][1], 1.5 + f * 9, 0, Math.PI * 2);
      ctx!.fillStyle = `rgba(${mix(INK, acc, glow * 0.6)},${f * f * 0.16})`;
      ctx!.fill();
    }
    ctx!.beginPath();
    ctx!.moveTo(pivotX, pivotY);
    ctx!.lineTo(bx, by);
    ctx!.strokeStyle = `rgba(${INK},0.5)`;
    ctx!.lineWidth = 1.5;
    ctx!.stroke();
    if (glow > 0.12) {
      ctx!.beginPath();
      ctx!.arc(bx, by, 14 + glow * 26, 0, Math.PI * 2);
      ctx!.strokeStyle = `rgba(${acc},${0.5 * glow})`;
      ctx!.lineWidth = 1.5;
      ctx!.stroke();
    }
    ctx!.beginPath();
    ctx!.arc(bx, by, 13, 0, Math.PI * 2);
    ctx!.fillStyle = `rgba(${mix(INK, acc, glow)},0.92)`;
    ctx!.fill();
    ctx!.beginPath();
    ctx!.arc(pivotX, pivotY, 4, 0, Math.PI * 2);
    ctx!.fillStyle = `rgba(${INK},0.9)`;
    ctx!.fill();
  }

  function drawMesh(t: number, acc: string) {
    if (!nodeBase) {
      nodeBase = [
        [0.5, 0.5], [0.27, 0.3], [0.72, 0.27], [0.8, 0.58],
        [0.6, 0.8], [0.3, 0.74], [0.18, 0.5], [0.5, 0.18],
      ];
      edges = [
        [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
        [7, 1], [7, 2], [1, 6], [5, 6], [4, 5], [3, 4], [2, 3],
      ];
    }
    const px = pointer.x * W;
    const py = pointer.y * H;
    const reach = Math.min(W, H) * 0.4;
    const pos = nodeBase.map(([fx, fy]) => {
      const x = fx * W;
      const y = fy * H;
      const dx = x - px;
      const dy = y - py;
      const d = Math.hypot(dx, dy) || 1;
      const infl = Math.max(0, 1 - d / reach);
      const f = infl * infl * 18;
      return [x + (dx / d) * f, y + (dy / d) * f] as [number, number];
    });
    const hub = pos[0];
    const dist = pos.map((p) => Math.hypot(p[0] - hub[0], p[1] - hub[1]));
    const maxD = Math.max.apply(null, dist);
    const P = 3.0;
    const wf = ((t / P) % 1) * (maxD + 40);
    const sig = 46;
    const act = dist.map((d) => Math.exp(-((wf - d) * (wf - d)) / (2 * sig * sig)));
    edges!.forEach(([a, b]) => {
      const A = pos[a];
      const B = pos[b];
      ctx!.beginPath();
      ctx!.moveTo(A[0], A[1]);
      ctx!.lineTo(B[0], B[1]);
      ctx!.strokeStyle = `rgba(${INK},0.13)`;
      ctx!.lineWidth = 1;
      ctx!.stroke();
      const e = Math.max(act[a], act[b]);
      if (e > 0.05) {
        ctx!.beginPath();
        ctx!.moveTo(A[0], A[1]);
        ctx!.lineTo(B[0], B[1]);
        ctx!.strokeStyle = `rgba(${acc},${0.5 * e})`;
        ctx!.lineWidth = 1.5;
        ctx!.stroke();
      }
    });
    pos.forEach((p, i) => {
      const a = act[i];
      const r = (i === 0 ? 5 : 3.2) + breath(t, 2.6) * 1.4 + a * 5;
      if (a > 0.05) {
        ctx!.beginPath();
        ctx!.arc(p[0], p[1], r + a * 10, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(${acc},${0.12 * a})`;
        ctx!.fill();
      }
      ctx!.beginPath();
      ctx!.arc(p[0], p[1], r, 0, Math.PI * 2);
      ctx!.fillStyle = `rgba(${mix(INK, acc, a)},0.92)`;
      ctx!.fill();
    });
  }

  function drawBreath(t: number, acc: string) {
    const cy = H * 0.5;
    const env = breath(t, 5.5);
    const ptr = pointer.active ? 1 - pointer.y : 0.5;
    const A = H * 0.07 * (0.35 + 0.65 * env) * (0.6 + 0.8 * ptr);
    const k = (2 * Math.PI) / (W * 0.5);
    const phase = t * 0.9;
    ctx!.beginPath();
    ctx!.moveTo(0, cy);
    ctx!.lineTo(W, cy);
    ctx!.strokeStyle = `rgba(${INK},0.07)`;
    ctx!.lineWidth = 1;
    ctx!.stroke();
    ctx!.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const edge = Math.sin((Math.PI * x) / W);
      const y =
        cy +
        (Math.sin(x * k - phase) + 0.3 * Math.sin(2 * x * k - phase * 1.6)) *
          A *
          edge;
      if (x === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.strokeStyle = `rgba(${INK},0.45)`;
    ctx!.lineWidth = 1.5;
    ctx!.stroke();
    const sx = ((t * 0.1) % 1) * W;
    const edge = Math.sin((Math.PI * sx) / W);
    const sy =
      cy +
      (Math.sin(sx * k - phase) + 0.3 * Math.sin(2 * sx * k - phase * 1.6)) *
        A *
        edge;
    ctx!.beginPath();
    ctx!.arc(sx, sy, 12, 0, Math.PI * 2);
    ctx!.fillStyle = `rgba(${acc},0.10)`;
    ctx!.fill();
    ctx!.beginPath();
    ctx!.arc(sx, sy, 4, 0, Math.PI * 2);
    ctx!.fillStyle = `rgba(${acc},0.95)`;
    ctx!.fill();
  }

  // ---- Loop ----
  let raf = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const t = (now - t0) / 1000;
    dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016;
    lastNow = now;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    applyIntro(t);
    if (!W || !H) return;
    ctx!.clearRect(0, 0, W, H);
    const acc = cfg.accent ? hexToRgb(cfg.accentColor) : INK;
    switch (cfg.animation) {
      case "Pulse Network":
        drawMesh(t, acc);
        break;
      case "Breathing Wave":
        drawBreath(t, acc);
        break;
      case "Levare Pendulum":
        drawPendulum(t, acc);
        break;
      case "Ictus Rings":
      default:
        drawRings(t);
        break;
    }
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    themeMql.removeEventListener("change", onTheme);
    window.removeEventListener("ag-theme", onTheme);
    wideMql.removeEventListener("change", onWidthChange);
    panel.removeEventListener("mousemove", onMove);
    panel.removeEventListener("mouseleave", onLeave);
  };
}
