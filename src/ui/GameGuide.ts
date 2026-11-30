import { ARENA_MAPS, BATTLE, ELIXIR, HAND_REROLL_COST, HAND_SIZE, OCCUPY, getUnitDefs } from '../config';
import type { Team, UnitDef } from '../config';
import type { CardArtwork } from './CardArtwork';
import { icon } from './Icons';

export function mountGameGuide(root: HTMLElement, trigger: HTMLButtonElement, artwork: CardArtwork): void {
  const guide = document.createElement('dialog');
  guide.className = 'game-guide';
  guide.setAttribute('aria-labelledby', 'guide-title');
  guide.innerHTML = `
    <div class="guide-header">
      <h2 id="guide-title">玩法字典</h2>
      <form method="dialog"><button class="icon-label" type="submit" autofocus>${icon('close')} <span>关闭</span></button></form>
    </div>
    <div class="guide-nav" role="group" aria-label="字典内容">
      <button type="button" data-guide-view="rules" aria-controls="guide-rules" aria-pressed="true">玩法</button>
      <button type="button" data-guide-view="cards" aria-controls="guide-cards" aria-pressed="false">卡牌</button>
    </div>
    <div class="guide-content">
      <section id="guide-rules" class="guide-rules">
        <div>
          <h3>部署与交战</h3>
          <p>选一张手牌，再点击战场指定落点。棋子从己方边缘入场，沿落点方向行军，抵达后才会自主移动和攻击。入场后的前 ${BATTLE.spawnProtection} 秒免疫攻击伤害。敌军进入己方共享视野后才会显示。</p>
          <p>敌方据点比可追击的敌军更近时，棋子优先过去占领，途中仍可攻击射程内的敌人。</p>
        </div>
        <div>
          <h3>占领与胜利</h3>
          <p>城镇有我方占领、中立、敌方占领三种状态。从敌方占领转为中立需要 ${OCCUPY.townStageTime} 秒，从中立转为己方占领再需要 ${OCCUPY.townStageTime} 秒。中立城镇挂灰旗。己方城镇提供半径 ${BATTLE.townVision} 个世界单位的视野和行动点加成。</p>
          <p>占领城镇时，棋子会转向可见敌军。敌军距离小于 ${OCCUPY.townEngageDistance} 个世界单位时，可移动接敌，进入射程后开火。城镇或主旗附近发生交火时，归属保持不变，停火后当前阶段从零计时。连续占领对方主旗 ${OCCUPY.mainFlagCaptureTime} 秒即可获胜。</p>
        </div>
        <div>
          <h3>地图与行动点</h3>
          <p>开局有 ${ELIXIR.start} 个行动点，基础速度为每 ${1 / ELIXIR.regenPerSec} 秒获得 1 个行动点。行动点获取加成只来自己方城镇，每座城镇增加 ${ELIXIR.bonusPerTown * 100}% 的基础速度。城镇在各自半场的均分位置附近随机分布。</p>
          <table class="guide-map-table">
            <thead><tr><th scope="col">地图</th><th scope="col">尺寸（宽 × 深）</th><th scope="col">每方城镇</th><th scope="col">行动点上限</th></tr></thead>
            <tbody>
              ${Object.values(ARENA_MAPS).map((map) => `
                <tr><th scope="row">${map.name}</th><td>${map.width} × ${map.depth}</td><td>${map.townRows * map.townColumns} 座</td><td>${map.elixirCap}</td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div>
          <h3>操作</h3>
          <p>左键拖动旋转，右键拖动平移，滚轮缩放。</p>
        </div>
      </section>
      <section id="guide-cards" class="guide-cards" hidden>
        <p>每手 ${HAND_SIZE} 张牌，打完自动补满。卡牌右上角显示部署所需的行动点。消耗 ${HAND_REROLL_COST} 个行动点可刷新整手牌。破甲达到目标装甲时造成面板攻击伤害，否则造成 1 点伤害。</p>
        <div class="guide-catalog"></div>
      </section>
    </div>
  `;

  const rules = guide.querySelector<HTMLElement>('#guide-rules')!;
  const cards = guide.querySelector<HTMLElement>('#guide-cards')!;
  const catalog = guide.querySelector<HTMLElement>('.guide-catalog')!;
  const rulesButton = guide.querySelector<HTMLButtonElement>('[data-guide-view="rules"]')!;
  const cardsButton = guide.querySelector<HTMLButtonElement>('[data-guide-view="cards"]')!;
  const content = guide.querySelector<HTMLElement>('.guide-content')!;

  const showCards = (visible: boolean) => {
    rules.hidden = visible;
    cards.hidden = !visible;
    rulesButton.setAttribute('aria-pressed', String(!visible));
    cardsButton.setAttribute('aria-pressed', String(visible));
    content.scrollTop = 0;
  };

  rulesButton.addEventListener('click', () => showCards(false));
  cardsButton.addEventListener('click', () => {
    if (!catalog.childElementCount) {
      for (const [team, name] of [['ally', '龙方'], ['enemy', '鹰方']] as const) {
        const title = document.createElement('h3');
        title.textContent = name;
        const grid = document.createElement('div');
        grid.className = 'guide-card-grid';
        const deck = getUnitDefs(team);
        for (const card of deck) grid.append(makeCardEntry(card, team, artwork));
        if (!deck.length) grid.textContent = '暂无卡牌';
        catalog.append(title, grid);
      }
    }
    showCards(true);
  });
  trigger.addEventListener('click', () => {
    catalog.replaceChildren();
    showCards(false);
    guide.showModal();
  });
  root.append(guide);
}

function makeCardEntry(card: UnitDef, team: Team, artwork: CardArtwork): HTMLElement {
  const entry = document.createElement('article');
  entry.className = 'guide-card';

  const portrait = artwork.create(card.model, team);
  const title = document.createElement('h4');
  title.textContent = card.name;
  const cost = document.createElement('span');
  cost.className = 'guide-card-cost';
  cost.textContent = `${card.cost} 行动点`;
  const header = document.createElement('header');
  header.append(title, cost);

  const stats = document.createElement('dl');
  const fields = [
    ['类型', card.pieceType || '未设置'],
    ['优先攻击', card.attackPriority || '就近攻击'],
    ['生命', card.hp],
    ['攻击', card.damage],
    ['装甲', card.armor],
    ['破甲', card.armorPen],
    ['射程', card.range],
    ['视野', card.visionRange],
    ['攻速', `${card.attackSpeed} 次/秒`],
    ['移动速度', `${card.speed ?? 2.2}/秒`],
  ] as const;
  for (const [label, value] of fields) {
    const field = document.createElement('div');
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = String(value);
    field.append(term, detail);
    stats.append(field);
  }

  const details = document.createElement('div');
  details.append(header, stats);
  entry.append(portrait, details);
  return entry;
}
