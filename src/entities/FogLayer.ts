// ============ 战场迷雾渲染层 ============
// 用低分辨率 CanvasTexture 覆盖整个战场：己方视野外的格子显示为深色迷雾。
// 32×36 像素的纹理每帧更新，开销极小。

import * as THREE from 'three';
import { GRID } from '../core/Grid';

export class FogLayer {
  private mesh: THREE.Mesh;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private texture: THREE.CanvasTexture;
  private imageData: ImageData;

  constructor(scene: THREE.Scene, width: number, depth: number) {
    const cols = GRID.cols;
    const rows = GRID.rows;
    this.canvas = document.createElement('canvas');
    this.canvas.width = cols;
    this.canvas.height = rows;
    this.ctx = this.canvas.getContext('2d')!;
    this.imageData = this.ctx.createImageData(cols, rows);

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.minFilter = THREE.LinearFilter;

    const geo = new THREE.PlaneGeometry(width, depth);
    const mat = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.set(0, 0.05, 0); // 略高于地面、低于棋子
    this.mesh.renderOrder = 1;
    scene.add(this.mesh);
  }

  /** 每帧更新迷雾：visible = 己方共享视野内的格子集合 */
  update(visible: Set<string>): void {
    const cols = GRID.cols;
    const rows = GRID.rows;
    const data = this.imageData.data;
    // 迷雾底色（深蓝灰）
    const fogR = 34;
    const fogG = 46;
    const fogB = 40;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = (row * cols + col) * 4;
        if (visible.has(`${col},${row}`)) {
          data[i] = 255;
          data[i + 1] = 255;
          data[i + 2] = 255;
          data[i + 3] = 0; // 可见：完全透明
        } else {
          data[i] = fogR;
          data[i + 1] = fogG;
          data[i + 2] = fogB;
          data[i + 3] = 100; // 不可见：约 39% 不透明（半透明，隐约可见棋盘）
        }
      }
    }
    this.ctx.putImageData(this.imageData, 0, 0);
    this.texture.needsUpdate = true;
  }
}
