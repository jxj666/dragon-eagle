import * as THREE from 'three';
import type { Team } from '../config';
import { FlagModel } from './FlagModel';

export const SITE_FOOTPRINT = 1.60;
export const LARGE_TOWN_FOOTPRINT = 2.40;
export const SITE_PLOTS = [[-0.64, -0.52], [0.64, -0.52], [-0.64, 0.52], [0.64, 0.52]] as const;
export const LARGE_TOWN_PLOTS = [-1.04, 0, 1.04].flatMap((z) => [-1.28, 0, 1.28].map((x) => [x, z] as const));

export class SiteModel extends THREE.Group {
  protected readonly flag: FlagModel;

  constructor(team: Team, isMainFlag: boolean, flagPlot: number, plots: readonly (readonly [number, number])[] = SITE_PLOTS) {
    super();
    const [x, z] = plots[flagPlot];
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
