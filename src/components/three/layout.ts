// All hand/coin placement constants live here so they're easy to tune.
// World units: camera fov 35 at z=CAM_Z looks at the origin; visible height at z=0 ≈ 4.4.
export const CAM_Z = 7;
export const HAND = {
  height: 3.1, // normalized hand height (world units)
  position: [0.05, -1.35, 0] as [number, number, number],
  rotation: [0, 0, 0] as [number, number, number],
};
/** coinAnchor position in HAND space (child of the hand root group, resting on the palm). */
export const ANCHOR = {
  position: [-0.05, 1.4, 0.25] as [number, number, number],
  coinHeight: 1.35, // every coin normalized to this bounding height
  coinMaxWidth: 1.25,
};
