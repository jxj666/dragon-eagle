// ============ 敌方 AI 系统 ============
// 简单自动出牌：攒够行动点就在随机位置部署对方兵种。
// 行动点在部署成功后才扣除（由 Game 转发 ai-deploy-success 事件）。

import { ArenaMap, BASE_PROGRESSION, Team, UnitDef, getUnitDefs, regenerateElixir } from '../config';
import { drawHand } from '../core/Deck';
import { EventBus } from '../core/EventBus';

export class AISystem {
  private events: EventBus;
  private aiElixir = 4;
  private timer = 2;
  private difficulty = 0.8;
  private baseLevel = BASE_PROGRESSION.startLevel;
  private hand: UnitDef[] = [];
  private deploymentsSinceUpgrade = 0;

  constructor(events: EventBus) {
    this.events = events;
    this.events.on('ai-deploy-success', ({ unitId, cost }: { unitId: string; cost: number }) => {
      this.aiElixir = Math.max(0, this.aiElixir - cost);
      this.deploymentsSinceUpgrade++;
      const index = this.hand.findIndex((unit) => unit.id === unitId);
      if (index >= 0) this.hand.splice(index, 1);
    });
  }

  reset(): void {
    this.aiElixir = 4;
    this.timer = 2;
    this.baseLevel = BASE_PROGRESSION.startLevel;
    this.deploymentsSinceUpgrade = 0;
    this.refreshHand();
  }

  refreshHand(): void {
    this.hand = [];
  }

  update(dt: number, team: Team, bonus: number, arena: ArenaMap): void {
    this.aiElixir = regenerateElixir(this.aiElixir, dt, bonus, arena.elixirCap);
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 1.5 + Math.random();
      if (Math.random() >= this.difficulty) return;
      const deck = getUnitDefs(team);
      if (!this.hand.length) this.hand = drawHand(deck, this.baseLevel);
      const { maxLevel, upgradeCost } = BASE_PROGRESSION;
      const saveForUpgrade = this.deploymentsSinceUpgrade >= 2 || (!this.hand.length && deck.length > 0);
      if (this.baseLevel < maxLevel && saveForUpgrade) {
        if (this.aiElixir < upgradeCost) return;
        this.aiElixir -= upgradeCost;
        this.baseLevel++;
        this.deploymentsSinceUpgrade = 0;
        this.hand = drawHand(deck, this.baseLevel);
        return;
      }
      this.deployRandom(team, arena);
    }
  }

  private deployRandom(team: Team, { width, depth }: ArenaMap): void {
    const affordable = this.hand.filter((unit) => unit.cost <= this.aiElixir);
    if (affordable.length === 0) return;
    const def = affordable[Math.floor(Math.random() * affordable.length)];
    const x = (Math.random() - 0.5) * (width - 1);
    const z = (team === 'ally' ? -1 : 1) * (depth / 2 - 8 - Math.random() * 5);
    // 不预扣；部署成功由 Game 转发扣费
    this.events.emit('ai-deploy', { unitId: def.id, x, z });
  }
}
