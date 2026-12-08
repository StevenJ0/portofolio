import { v, type V3 } from './vec';

// World units ≈ metres. Base top is y = 0.
// v2: the coffee cabinet sits tight against the far (−z) end of the desk, as in the reference.
export const BASE = { size: 3.05, thickness: 0.26, cx: -0.52, cz: -0.45 };
export const DESK = { x0: -1.745, x1: -0.895, z0: -1.25, z1: 0.95, top: 0.74, thickness: 0.07 };
export const SEAT_TOP = 0.48;
/** Chair pose: position of the column, yaw about +y (0 = backrest towards +x). */
export type ChairPose = { x: number; z: number; yaw: number };
export const CHAIR_IN: ChairPose = { x: -0.4, z: -0.1, yaw: 0 };
/** Rolled back from the desk (pushed with the body seated on it). */
export const CHAIR_BACK: ChairPose = { x: -0.17, z: -0.13, yaw: 0.1 };
export const CABINET = { x0: -0.84, x1: 0.28, z0: -1.86, z1: -1.29, top: 0.75 };
export const MACHINE = { x: 0.02, z: -1.57 };
/** Spout outlet (bottom of the nozzle) in world space. */
export const SPOUT: V3 = v(MACHINE.x - 0.02, CABINET.top + 0.2875, MACHINE.z + 0.13);
/** Cup is described by its bottom centre. */
export const CUP_HOME: V3 = v(-0.99, DESK.top, 0.31);
export const CUP_TRAY: V3 = v(SPOUT[0], CABINET.top + 0.04, SPOUT[2]);
export const SAUCER: V3 = v(-0.52, CABINET.top, -1.56);
export const CUP_H = 0.105;
export const CUP_GRIP = 0.06; // palm centre height above the cup bottom
export const CUP_REACH = 0.058; // palm centre sits this far from the cup axis, on the near side

export const KEYBOARD = { x0: -1.095, x1: -0.905, z0: -0.35, z1: 0.17, keyTop: DESK.top + 0.034 + 0.008, keyX0: -1.075, keyX1: -0.93, keyZ0: -0.326, keyZ1: 0.146 };
