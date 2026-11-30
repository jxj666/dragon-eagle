// ============ 敌方 AI 系统 ============
// 简单自动出牌：攒够行动点就在随机位置部署对方兵种。
// 行动点在部署成功后才扣除（由 Game 转发 ai-deploy-success 事件）。

import { ArenaMap, Team, getUnitDefs, regenerateElixir } from '../config';
import { EventBus } from '../core/EventBus';

export class AISystem {
  private events: EventBus;
  private aiElixir = 4;
  private timer = 2;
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

  update(dt: number, team: Team, bonus: number, arena: ArenaMap): void {
    this.aiElixir = regenerateElixir(this.aiElixir, dt, bonus, arena.elixirCap);
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 1.5 + Math.random();
      if (Math.random() < this.difficulty) this.deployRandom(team, arena);
    }
  }

  private deployRandom(team: Team, { width, depth }: ArenaMap): void {
    const defs = getUnitDefs(team);
    if (defs.length === 0) return;
    const def = defs[Math.floor(Math.random() * defs.length)];
    if (this.aiElixir < def.cost) return;
    const x = (Math.random() - 0.5) * (width - 1);
    const z = (team === 'ally' ? -1 : 1) * (depth / 2 - 8 - Math.random() * 5);
    // 不预扣；部署成功由 Game 转发扣费
    this.events.emit('ai-deploy', { unitId: def.id, x, z });
  }
}
