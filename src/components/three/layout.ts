// All hand/coin placement constants live here so they're easy to tune.
// World units: camera fov 35 at z=CAM_Z looks at the origin; visible height at z=0 ≈ 4.4.
// QA helper: URL params override values for quick tuning, e.g. ?still&hrx=0&hry=1.2&hy=-1.3&ax=0&ay=0&az=0.4&ch=1.2
const q = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
const n = (k: string, d: number) => (q.has(k) ? parseFloat(q.get(k)!) : d);

export const CAM_Z = 7;
export const HAND = {
  height: n('hh', 3.1), // normalized hand height (world units)
  position: [n('hx', 0.05), n('hy', -0.8), 0] as [number, number, number],
  rotation: [n('hrx', 0), n('hry', -1.57), n('hrz', 0)] as [number, number, number],
};
/** coinAnchor position in HAND space (child of the hand root group, resting on the palm). */
export const ANCHOR = {
  position: [n('ax', 0), n('ay', 0.5), n('az', 0.6)] as [number, number, number],
  coinHeight: n('ch', 1.75), // every coin normalized to this bounding height
  coinMaxWidth: n('cw', 2.2),
};
/** Coin hovers above the palm with its own gentle bob (user request 2026-11-28). ?cfamp=&cfspd= */
export const COIN_FLOAT = {
  amp: n('cfamp', 0.06), // extra vertical bob of the coin above the hand
  speed: n('cfspd', 1.6),
};
/** Hand floating motion (user request 2026-11-28). Tune via ?famp=&fsway=&ftilt= */
export const FLOAT = {
  amp: n('famp', 0.07), // vertical bob amplitude (world units)
  sway: n('fsway', 0.02), // horizontal drift
  tilt: n('ftilt', 0.025), // radians
};

/**
 * Mobile (<768px) perf + sharpness (Session #44, 2026-11-29): the canvas only covers the top
 * MOBILE_STAGE fraction of the viewport (the text sits below it anyway), so ~36% fewer pixels are
 * rendered and we can afford DPR 2 + MSAA. The camera uses setViewOffset so the framing is
 * exactly the same as the old full-viewport canvas. Keep in sync with `.stage` height in globals.css.
 */
export const MOBILE_STAGE = 0.64;
export const isMobileStage = (w: number) => w < 768;
/** Height (px) of the virtual full-viewport frame the camera is framed for. */
export const frameHeight = (size: { width: number; height: number }) =>
  isMobileStage(size.width) ? size.height / MOBILE_STAGE : size.height;
