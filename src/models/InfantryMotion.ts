import type { Group, Object3D } from 'three';

export const INFANTRY_HIP_HEIGHT = 0.387;
export const INFANTRY_LEFT_LEG_NAME = 'infantry-left-leg';
export const INFANTRY_RIGHT_LEG_NAME = 'infantry-right-leg';
export const INFANTRY_UPPER_BODY_NAME = 'infantry-upper-body';

const cycle = 2 * Math.PI;
const bootBottom = 0.008;

export class InfantryMotion {
  private readonly leftLeg?: Object3D;
  private readonly rightLeg?: Object3D;
  private readonly upperBody?: Object3D;
  private readonly radiansPerUnit: number;
  private phase = 0;
  private amplitude = 0;

  constructor(model: Group) {
    this.leftLeg = model.getObjectByName(INFANTRY_LEFT_LEG_NAME);
    this.rightLeg = model.getObjectByName(INFANTRY_RIGHT_LEG_NAME);
    this.upperBody = model.getObjectByName(INFANTRY_UPPER_BODY_NAME);
    this.radiansPerUnit = cycle / (0.76 * Math.max(0.1, model.scale.x));
  }

  update(distanceMoved: number, dt: number): void {
    if (!this.leftLeg || !this.rightLeg || !this.upperBody) return;
    const walking = distanceMoved > 0.0001;
    if (!walking && this.amplitude === 0) return;
    if (walking) this.phase = (this.phase + distanceMoved * this.radiansPerUnit) % cycle;
    const targetAmplitude = walking ? 1 : 0;
    this.amplitude += (targetAmplitude - this.amplitude) * (1 - Math.exp(-dt * 18));
    if (!walking && this.amplitude < 0.004) this.amplitude = 0;

    const swing = Math.sin(this.phase) * this.amplitude;
    const lift = Math.cos(this.phase) * this.amplitude;
    this.poseLeg(this.leftLeg, swing, lift, -1);
    this.poseLeg(this.rightLeg, -swing, -lift, 1);
    this.upperBody.position.y = INFANTRY_HIP_HEIGHT + (Math.abs(lift) - 0.5 * this.amplitude) * 0.036;
    this.upperBody.rotation.z = swing * 0.046;
    this.upperBody.rotation.x = this.amplitude * 0.067;
  }

  private poseLeg(leg: Object3D, swing: number, lift: number, side: number): void {
    const angle = 0.49 * swing;
    const sin = Math.sin(angle);
    // Correct the sole height as the leg rotates, then lift the foot that is stepping forward.
    const soleZ = side * 0.055 + 0.04 + Math.sign(sin) * 0.125;
    const soleY = (bootBottom - INFANTRY_HIP_HEIGHT) * Math.cos(angle) - soleZ * sin;
    leg.position.y = bootBottom - soleY + Math.max(0, -lift) * 0.072;
    leg.rotation.x = angle;
  }
}
