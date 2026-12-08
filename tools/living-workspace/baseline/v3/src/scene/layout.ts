import { v, type V3 } from './vec';

// World units ≈ metres. Base top is y = 0.
// v3: the coffee cabinet stands flush against the far (−z) end of the desk and overlaps it along x, so desk and
// cabinet read as one continuous counter from the camera. The base is shallower in front (+x).
export const BASE = { sx: 2.2, sz: 3.0, thickness: 0.26, cx: -0.87, cz: -0.45 };
export const DESK = { x0: -1.745, x1: -0.895, z0: -1.25, z1: 0.95, top: 0.74, thickness: 0.07 };
/** Thick end panel at the cabinet side of the desk (v3: 12 cm, flush with the desk end). */
export const DESK_END = { thickness: 0.12 };
export const SEAT_TOP = 0.48;
/** Chair pose: position of the column, yaw about +y (0 = backrest towards +x). */
export type ChairPose = { x: number; z: number; yaw: number };
export const CHAIR_IN: ChairPose = { x: -0.47, z: -0.1, yaw: 0 };
/** Rolled back from the desk (pushed off the desk edge with the left hand while seated). */
export const CHAIR_BACK: ChairPose = { x: -0.18, z: -0.03, yaw: 0.06 };
export const CABINET = { x0: -1.2, x1: -0.08, z0: -1.82, z1: -1.26, top: 0.75 };
export const MACHINE = { x: -0.34, z: -1.55 };
/** Spout outlet (bottom of the nozzle) in world space. */
export const SPOUT: V3 = v(MACHINE.x - 0.02, CABINET.top + 0.2875, MACHINE.z + 0.13);
/** Cup is described by its bottom centre. */
export const CUP_HOME: V3 = v(-0.945, DESK.top, 0.27);
export const CUP_TRAY: V3 = v(SPOUT[0], CABINET.top + 0.04, SPOUT[2]);
export const SAUCER: V3 = v(-0.78, CABINET.top, -1.55);
export const CUP_H = 0.105;
export const CUP_GRIP = 0.072; // palm centre height above the cup bottom
export const CUP_REACH = 0.1; // the left palm holds the handle: it sits this far from the cup axis, on the figure's left

/** Low-profile keyboard (v3). Keys are laid out in rows along x (towards the typist) and columns along z. */
export const KEYBOARD = {
  cx: -1.0, cz: -0.05, sx: 0.16, sz: 0.46, base: 0.014,
  rows: 4, cols: 12, rowX0: -1.051, rowStep: 0.034, colZ0: -0.249, colStep: 0.0362, keyX: 0.027, keyZ: 0.031, keyH: 0.007,
  keyTop: DESK.top + 0.014 + 0.007,
};
/** Thin monitor on a slim stand, facing the typist (+x). `bottom` is the lower edge of the panel. */
export const MONITOR = { x: -1.42, z: -0.07, w: 0.64, h: 0.38, depth: 0.024, bezel: 0.014, bottom: DESK.top + 0.15, tilt: 0.07 };
export const MOUSE: V3 = v(-0.99, DESK.top, -0.42);
