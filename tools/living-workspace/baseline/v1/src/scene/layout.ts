import { v, type V3 } from './vec';

// World units ≈ metres. Base top is y = 0, centred on the origin.
export const BASE = { size: 3.25, thickness: 0.26, cx: -0.16, cz: -0.14 };
export const DESK = { x0: -1.745, x1: -0.895, z0: -1.25, z1: 0.95, top: 0.74, thickness: 0.07 };
export const SEAT_TOP = 0.48;
export const CHAIR_IN = { x: -0.4, z: -0.1, yaw: 0 };
export const CHAIR_OUT = { x: 0.02, z: 0.56, yaw: 0.45 };
export const CABINET = { x0: -0.08, x1: 1.04, z0: -1.72, z1: -1.15, top: 0.75 };
export const MACHINE = { x: 0.78, z: -1.47 };
/** Cup is described by its bottom centre. */
export const CUP_HOME: V3 = v(-0.99, DESK.top, 0.31);
export const CUP_TRAY: V3 = v(MACHINE.x - 0.02, CABINET.top + 0.04, -1.32);
export const SAUCER: V3 = v(0.22, CABINET.top, -1.38);
export const CUP_GRIP = 0.065; // hand centre sits this far above the cup bottom
