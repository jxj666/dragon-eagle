import * as THREE from 'three';
import type { Team } from '../config';
import { FlagModel } from './FlagModel';

export const SITE_FOOTPRINT = 1.60;
export const SITE_PLOTS = [[-0.64, -0.52], [0.64, -0.52], [-0.64, 0.52], [0.64, 0.52]] as const;

export class SiteModel extends THREE.Group {
  private readonly flag: FlagModel;

  constructor(team: Team, isMainFlag: boolean, flagPlot: number) {
    super();
    const [x, z] = SITE_PLOTS[flagPlot];
    const direction = team === 'ally' ? -1 : 1;
    this.flag = new FlagModel(isMainFlag, team);
    this.flag.position.set(x * direction, 0, z * direction);
    this.add(this.flag);
  }

  faceViewer(team: Team): void {
    this.flag.faceViewer(team);
  }

  setCloth(team: Team, gray: boolean): void {
    this.flag.setCloth(team, gray);
  }

  wave(time: number): void {
    this.flag.wave(time + this.position.x * 0.05 + this.position.z * 0.019);
  }

  dispose(): void {
    this.flag.dispose();
  }
}
