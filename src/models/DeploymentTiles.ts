import * as THREE from 'three';
import { Team } from '../config';
import { GRID, Cell, cellCenter } from '../core/Grid';

export const DEPLOY_TILE_HEIGHT = 0.10;

export class DeploymentTiles {
  private readonly material = new THREE.MeshStandardMaterial({ roughness: 1 });
  private readonly mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.94, DEPLOY_TILE_HEIGHT, 0.94), this.material, GRID.cols * GRID.rows,
  );
  private readonly transform = new THREE.Matrix4();
  private current: ReadonlyMap<string, Cell> | null = null;

  constructor(scene: THREE.Scene) {
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.mesh);
  }

  show(team: Team, cells: ReadonlyMap<string, Cell> | null): void {
    if (cells === this.current) return;
    this.current = cells;
    this.mesh.visible = !!cells?.size;
    if (!cells?.size) return;

    this.material.color.setHex(team === 'ally' ? 0xaab691 : 0x93aeb4);
    let i = 0;
    for (const { col, row } of cells.values()) {
      const { x, z } = cellCenter(col, row);
      this.transform.makeTranslation(x, DEPLOY_TILE_HEIGHT / 2, z);
      this.mesh.setMatrixAt(i++, this.transform);
    }
    this.mesh.count = i;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
