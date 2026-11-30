import { ARENA_MAPS, BATTLE, ELIXIR, HAND_REROLL_COST, HAND_SIZE, MAIN_BASE_HP, OCCUPY, getUnitDefs } from '../config';
import type { Team, UnitDef } from '../config';
import type { CardArtwork } from './CardArtwork';
import { icon } from './Icons';

const statLabels = {
  heart: '生命', battle: '攻击', shield: '装甲', pierce: '破甲', range: '射程', cadence: '攻速',
  eye: '视野', move: '移动速度', bolt: '行动点', tag: '类型', center: '优先攻击', timer: '部署时间',
} as const;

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
          <p>射程内发现可见敌军时，棋子停下交战。行进时，敌占、灰旗中立或正被敌军占领的城镇若比最近的可见敌军更近或一样近，棋子优先向城镇移动。</p>
          <p>有部署时间的棋子停下架设，完成后开火。失去攻击目标后，用相同时间收起。每次开火按破甲基数的 ${BATTLE.minPenetrationMultiplier}–${BATTLE.maxPenetrationMultiplier} 倍随机计算。命中时，破甲达到目标装甲则造成面板伤害，低于目标装甲则造成 1 点伤害。</p>
        </div>
        <div>
          <h3>占领与胜利</h3>
          <p>城镇有我方占领、中立、敌方占领三种状态。从敌方占领转为中立需要 ${OCCUPY.townStageTime} 秒，从中立转为己方占领再需要 ${OCCUPY.townStageTime} 秒。中立城镇挂灰旗。己方城镇提供视野和行动点加成。</p>
          <p>占领城镇时，敌军距离小于 ${OCCUPY.townEngageDistance} 个世界单位且比据点更近，棋子才会移动接敌。守位时也可转向并攻击射程内的敌军。城镇附近交火会打断占领，停火后当前阶段从零计时。</p>
          <p>每方主基地有 ${MAIN_BASE_HP} 点生命值，归属固定。棋子优先攻击射程内的敌军，其次攻击射程内的敌方主基地。摧毁敌方主基地即可获胜。</p>
        </div>
        <div>
          <h3>地图与行动点</h3>
          <p>开局有 ${ELIXIR.start} 个行动点，基础速度为每 ${1 / ELIXIR.regenPerSec} 秒获得 1 个行动点。每座己方控制的城镇为行动点获取增加 ${ELIXIR.bonusPerTown * 100}% 的基础速度，开局持有和之后占领的城镇都计入。城镇在各自半场的均分位置附近随机分布。</p>
          <table class="guide-map-table">
            <thead><tr><th scope="col">地图</th><th scope="col">尺寸（宽 × 深）</th><th scope="col">每方城镇</th><th scope="col">主基地与城镇视野半径</th><th scope="col">行动点上限</th></tr></thead>
            <tbody>
              ${Object.values(ARENA_MAPS).map((map) => `
                <tr><th scope="row">${map.name}</th><td>${map.width} × ${map.depth}</td><td>${map.townRows * map.townColumns} 座</td><td>${map.siteVision}</td><td>${map.elixirCap}</td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div>
          <h3>操作</h3>
          <p>移动端固定为 45° 俯视。单指向上下左右拖动可平移地图，双指捏合只调整缩放。手牌可以横向滑动，选中卡牌后轻点战场放置棋子。</p>
          <p>鼠标左键拖动旋转、右键拖动平移，滚轮缩放。「视图居中」回到地图中心，「主基地居中」聚焦己方主基地。</p>
          <p>右上角的「全屏」可切换显示模式。移动设备进入全屏后会尝试锁定横屏，浏览器限制方向锁定时可手动横屏。</p>
        </div>
      </section>
      <section id="guide-cards" class="guide-cards" hidden>
        <p>每手 ${HAND_SIZE} 张牌，用完补满，消耗 ${HAND_REROLL_COST} 行动点可刷新。</p>
        <details class="guide-stat-legend">
          <summary>属性图例</summary>
          <ul>${(Object.keys(statLabels) as Array<keyof typeof statLabels>).map((symbol) => `
            <li class="icon-label">${icon(symbol)} <span>${statLabels[symbol]}</span></li>
          `).join('')}</ul>
        </details>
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
      for (const [team, name] of [['ally', '龙'], ['enemy', '鹰']] as const) {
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
  const header = document.createElement('header');
  header.append(portrait, title);

  const stats = document.createElement('dl');
  const fields = [
    ['heart', card.hp],
    ['battle', card.damage],
    ['shield', card.armor],
    ['pierce', card.armorPen],
    ['range', card.range],
    ['cadence', card.attackSpeed, '/s'],
    ['eye', card.visionRange],
    ['move', card.speed ?? 2.2, '/s'],
    ['bolt', card.cost],
    ['tag', card.pieceType],
    ['center', card.attackPriority],
    ['timer', card.deploymentTime, 's'],
  ] as const;
  for (const [symbol, value, suffix = ''] of fields) {
    if (value === 0 || value === '' || value === '0') continue;
    const label = statLabels[symbol];
    const field = document.createElement('div');
    field.title = `${label} ${value}${suffix}`;
    const term = document.createElement('dt');
    term.innerHTML = icon(symbol);
    const accessibleLabel = document.createElement('span');
    accessibleLabel.className = 'guide-stat-label';
    accessibleLabel.textContent = label;
    term.append(accessibleLabel);
    const detail = document.createElement('dd');
    detail.textContent = `${value}${suffix}`;
    field.append(term, detail);
    stats.append(field);
  }

  entry.append(header, stats);
  return entry;
}
