// ============ 敌方 AI 系统 ============
// 简单自动出牌：攒够点数就在随机位置部署对方兵种。
// 点数在部署成功后才扣除（由 Game 转发 ai-deploy-success 事件）。

import { ARENA, Team, getUnitDefs } from '../config';
import { EventBus } from '../core/EventBus';

export class AISystem {
  private events: EventBus;
  private aiElixir = 4;
  private timer = 2;
  private readonly regen = 0.2;
  private difficulty = 0.8;

  constructor(events: EventBus) {
    this.events = events;
    this.events.on('ai-deploy-success', (cost: number) => {
      this.aiElixir = Math.max(0, this.aiElixir - cost);
    });
  }

  reset(): void {
    this.aiElixir = 4;
    this.timer = 2;
  }

  update(dt: number, team: Team): void {
    this.aiElixir = Math.min(10, this.aiElixir + this.regen * dt);
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 1.5 + Math.random();
      if (Math.random() < this.difficulty) this.deployRandom(team);
    }
  }

  private deployRandom(team: Team): void {
    const defs = getUnitDefs(team);
    if (defs.length === 0) return;
    const def = defs[Math.floor(Math.random() * defs.length)];
    if (this.aiElixir < def.cost) return;
    // 不预扣；部署成功由 Game 转发扣费
    const x = (Math.random() - 0.5) * (ARENA.width - 3);
    const z = (team === 'ally' ? -1 : 1) * (ARENA.maxZ - 3 - Math.random() * 4);
    this.events.emit('ai-deploy', { unitId: def.id, x, z });
  }
}
