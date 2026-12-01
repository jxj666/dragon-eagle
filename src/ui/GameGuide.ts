import { ARENA_MAPS, BASE_PROGRESSION, BATTLE, ELIXIR, HAND_REROLL_COST, HAND_SIZE, MAIN_BASE_HP, OCCUPY, TOWN_MIN_SPACING, TOWN_VISION_RADIUS, getCardDefs } from '../config';
import type { Team, UnitDef } from '../config';
import { AIR_DEFENSE_DEPLOYMENT_TIME, INFANTRY_SQUAD_COST, MAX_UNIT_COST, MAX_UNIT_STARS, MIN_HELICOPTER_STARS } from '../data/EditorData';
import { CARD_TYPE_LABELS, EFFECT_CARDS, getCardType, MISSILE_BLAST_DIAMETER, isEffectCard } from '../data/EffectCards';
import type { CardDef, CardType } from '../data/EffectCards';
import { FIGHTER_PATROL_RADIUS, INFANTRY_DEPLOYMENT_COUNT, isAirDefenseInfantry, isFighterDesign, pieceFamily, targetsOnlyAir } from '../models/PieceDesign';
import type { CardArtwork } from './CardArtwork';
import { icon } from './Icons';
import { getCardDisplayName } from './CardIdentity';
import { getEquipmentRecord, getWeaponDescription } from './UnitDescriptions';
import { UnitModelPreview } from './UnitModelPreview';
import './GameGuide.css';

const statLabels = {
  heart: '生命', battle: '攻击', shield: '装甲', pierce: '破甲', range: '射程', 'target-altitude': '射高', cadence: '攻速',
  eye: '视野', move: '移动速度', bolt: '行动点', tag: '单位类型', center: '优先攻击', timer: '部署时间',
  altitude: '飞行高度', star: '星级', bow: '攻击目标',
} as const;

const legendLabels: Partial<Record<keyof typeof statLabels, string>> = {
  range: '射程或爆炸直径',
  battle: '攻击或固定伤害',
  move: '速度',
  center: '优先攻击或圆锥精度',
};

const catalogTeams = [['ally', '龙'], ['enemy', '鹰']] as const;
const catalogTypes = {
  infantry: '步兵',
  lightVehicle: '越野车',
  tank: '坦克',
  ifv: '战车',
  artillery: '火炮',
  helicopter: '直升机',
  fighter: '战斗机',
  airDefense: '防空',
  effect: '导弹效果',
} satisfies Record<ReturnType<typeof pieceFamily> | 'effect', string>;

type GuideStat = readonly [symbol: keyof typeof statLabels, value: string | number, suffix?: string, label?: string];

interface CatalogEntry {
  el: HTMLElement;
  stars: string;
  cardType: CardType;
  type: keyof typeof catalogTypes;
}

interface CatalogGroup {
  section: HTMLElement;
  team: Team;
  entries: CatalogEntry[];
}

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
        <div class="guide-rules-mode" role="group" aria-label="玩法介绍模式">
          <button type="button" aria-controls="guide-quick-rules" aria-pressed="true">简略</button>
          <button type="button" aria-controls="guide-detailed-rules" aria-pressed="false">详细</button>
        </div>
        <div id="guide-quick-rules" class="guide-rule-panels">
          <div>
            <h3>开局</h3>
            <ul class="guide-quick-steps">
              <li>选地图大小和电脑难度。</li>
              <li>选 ${BASE_PROGRESSION.startLevel}–${BASE_PROGRESSION.maxLevel} 星起步，双方从同一等级开始。</li>
              <li>选龙方或鹰方开战。</li>
            </ul>
          </div>
          <div>
            <h3>出牌</h3>
            <ul class="guide-quick-steps">
              <li>选一张牌，再点战场部署。</li>
              <li>卡面数字是出牌费用。行动点会自动恢复。</li>
              <li>点「升本${BASE_PROGRESSION.upgradeCost}」解锁高星牌并换手牌，点「刷新${HAND_REROLL_COST}」只换手牌。</li>
            </ul>
          </div>
          <div>
            <h3>卡牌类型</h3>
            <ul class="guide-quick-steps">
              <li>普通卡的单位到达落点后会自行移动和作战。</li>
              <li>驻留卡的单位会在指定位置驻守或盘旋。</li>
              <li>导弹效果卡会在落点附近爆炸，也可能伤到友军。</li>
            </ul>
          </div>
          <div>
            <h3>城镇与胜负</h3>
            <ul class="guide-quick-steps">
              <li>城镇开局都是中立的，派单位过去即可争夺。</li>
              <li>占领城镇，获得视野并加快行动点恢复。</li>
              <li>摧毁敌方主基地即可获胜。</li>
            </ul>
          </div>
          <div>
            <h3>查看战场</h3>
            <ul class="guide-quick-steps">
              <li>拖动可平移战场，用鼠标滚轮或双指捏合缩放。手机可在小地图下方切换视角。</li>
              <li>小地图上，菱形是主基地，圆圈是城镇。</li>
              <li>鼠标悬停可看单位名称，手机可在未选牌时轻点单位。</li>
            </ul>
          </div>
        </div>
        <div id="guide-detailed-rules" class="guide-rule-panels" hidden>
          <div>
            <h3>部署与交战</h3>
            <p>选一张单位牌，再点击战场指定落点。固定尺寸的竖直箭头指向落点，龙方为红色，鹰方为蓝色。棋子从己方边缘入场，普通棋子通常在抵达落点或途中被命中后自主行动。入场后的前 ${BATTLE.spawnProtection} 秒免疫伤害。</p>
            <p>普通步兵卡默认消耗 ${INFANTRY_SQUAD_COST} 个行动点，派出 ${INFANTRY_DEPLOYMENT_COUNT} 名步兵，分别前往落点及附近空地。反坦克步兵、狙击兵和防空步兵每张牌默认消耗 1 个行动点，派出 1 人。</p>
            <p>开局时整张战场地图都已探索。当前视野内保持清晰，视野以外覆盖半透明灰雾。敌方棋子只在当前视野内显示。</p>
            <p>射程按水平距离计算，射高是能攻击的目标高度上限。默认直升机的飞行高度和射高均为 10，可以对地和对空。普通地面棋子的默认射高为 0，会略过超过射高的敌机，继续移动或攻击其他可交战的目标。</p>
            <p>普通地面棋子被高于自身射高的直升机命中时，照常部署、推进、占领或对地交战。伤害和入场保护仍按原规则结算。</p>
            <p>直升机可飞越据点和地面棋子，也能在城镇上方停留并占领城镇。</p>
            <p>歼-10 和 F-16 是 3 星驻留卡。战机以选定落点为圆心，按半径 ${FIGHTER_PATROL_RADIUS} 盘旋，只发射空对空导弹。直升机无法攻击战机，防空车辆可以反制。</p>
            <p>直升机发射火箭弹，默认优先攻击视野和攻击范围内的敌方直升机，其次攻击其他可交战目标。移动仍按敌军与据点的距离判断。</p>
            <p>普通防空卡接敌时停下架设，失去目标后收起并继续行进。防空步兵只攻击直升机，自行高炮单发伤害较低，野战伴随防空单发伤害居中。</p>
            <p>M777 榴弹炮与驻留防空卡抵达落点后架设驻守。红旗-16F 和爱国者是 3 星中程防空，红旗-9 和「台风」是 5 星远程防空。防空架设时间为 ${AIR_DEFENSE_DEPLOYMENT_TIME.min}–${AIR_DEFENSE_DEPLOYMENT_TIME.max} 秒。</p>
            <p>普通棋子发现射程和射高内的可见敌军时停下交战。可自主移动的棋子优先向较近的城镇或敌军移动。到达城镇后，会绕开建筑接近城镇附近可攻击的敌军。</p>
            <p>默认步枪和机枪射击间隔较短、单发伤害较低。坦克炮和榴弹炮单发伤害较高，射击间隔也较长。各类武器有不同的开火与命中音效。</p>
            <p>有部署时间的普通棋子接敌时停下架设，失去攻击目标后用相同时间收起。每次开火按破甲基数的 ${BATTLE.minPenetrationMultiplier}–${BATTLE.maxPenetrationMultiplier} 倍随机计算。命中时，破甲达到目标装甲则造成面板伤害，低于目标装甲则造成 1 点伤害。</p>
            <p>反坦克步兵优先攻击地面装甲单位。狙击兵优先攻击步兵，命中步兵时直接造成面板伤害，对其他目标仍按普通破甲规则结算。</p>
          </div>
          <div>
            <h3>占领与胜利</h3>
            <p>已完成部署的地面棋子和直升机都能争夺城镇。占领范围按与城镇中心的水平距离计算。M777 在占领范围内完成架设后可参与争夺。M777 和防空卡可直接点选城镇，落点会设在建筑外侧。</p>
            <p>所有城镇开局均为灰旗中立。连续争夺中立城镇 ${OCCUPY.townStageTime} 秒即可占领。敌方城镇需先经过 ${OCCUPY.townStageTime} 秒转为中立，再占领。己方城镇提供视野和行动点加成。</p>
            <p>可自主移动的棋子守位时，只有可攻击的敌军距离小于 ${OCCUPY.townEngageDistance} 个世界单位且比据点更近，才会移动接敌。</p>
            <p>附近空战或防空交火未波及普通地面棋子时，占领照常计时。普通地面棋子只受到高于自身射高的敌方直升机攻击时也是如此。占领范围受到争夺、发生地面交战，或者范围内的普通地面进攻方与可反击的敌机交战时，当前阶段的占领计时归零。仅由直升机或防空棋子占领时，范围内发生交战也会使计时归零。</p>
            <p>每方主基地有 ${MAIN_BASE_HP} 点生命值，归属固定。可攻击地面的棋子优先攻击射程内的敌军，其次攻击射程内的敌方主基地。摧毁敌方主基地即可获胜。</p>
          </div>
          <div>
            <h3>导弹效果牌</h3>
            <p>主基地达到 ${EFFECT_CARDS.ally.stars} 级后可抽到导弹效果牌。花费 ${EFFECT_CARDS.ally.cost} 行动点选定瞄准点，导弹从己方边缘飞出。内圈标示爆炸半径，外圈标示考虑落点偏移后可能波及的最大范围。</p>
            <p>圆锥精度表示实际落点到瞄准点的最大偏移。东风-11 高抛飞行，速度 ${EFFECT_CARDS.ally.speed}/s，圆锥精度 ${EFFECT_CARDS.ally.maxDeviation}（0–${EFFECT_CARDS.ally.maxDeviation} 随机）。战斧低空飞行，速度 ${EFFECT_CARDS.enemy.speed}/s，圆锥精度 ${EFFECT_CARDS.enemy.maxDeviation}（0–${EFFECT_CARDS.enemy.maxDeviation} 随机）。</p>
            <p>爆炸直径为 ${MISSILE_BLAST_DIAMETER} 个世界单位，对范围内的双方地面棋子、城镇和主基地造成 ${EFFECT_CARDS.ally.damage} 点固定伤害，直接扣减生命值。空中棋子保持安全，地面棋子的入场保护照常生效。双方主基地同时归零时为平局。</p>
          </div>
          <div>
            <h3>基地升级与发牌</h3>
            <p>开战前可选 ${BASE_PROGRESSION.startLevel}–${BASE_PROGRESSION.maxLevel} 星起步，默认 1 星。双方主基地从所选等级开始。点击手牌上方的基地等级按钮，消耗 ${BASE_PROGRESSION.upgradeCost} 行动点升 1 级并免费换牌。</p>
            <p>每张牌先从不高于基地等级、且至少有一张可用牌的星级中等概率选星级，再从该星级的卡牌中等概率选牌。1 级只发 1 星牌，2 级在两档都有牌时各占 50%，依次类推。</p>
            <p>直升机最低为 ${MIN_HELICOPTER_STARS} 星，主基地达到对应等级后才会抽到。</p>
          </div>
          <div>
            <h3>地图与行动点</h3>
            <p>开战界面默认选择小型地图和简单的敌人。难度越高，敌人越频繁地出牌，也更倾向于选择适合当前战况的牌。</p>
            <p>每个半场按城镇数划分为等大的区域，每块在远离边沿的位置随机生成一座城镇。任意两座城镇的中心至少相距 ${TOWN_MIN_SPACING} 个世界单位。城镇视野半径为 ${TOWN_VISION_RADIUS}。</p>
            <p>开局有 ${ELIXIR.start} 个行动点，基础速度为每 ${1 / ELIXIR.regenPerSec} 秒获得 1 个行动点。每占领一座城镇，每秒获得的行动点增加基础速度的 ${ELIXIR.bonusPerTown * 100}%。</p>
            <table class="guide-map-table">
              <thead><tr><th scope="col">地图</th><th scope="col">尺寸（宽 × 深）</th><th scope="col">每半场城镇</th><th scope="col">主基地视野半径</th><th scope="col">行动点上限</th></tr></thead>
              <tbody>
                ${Object.values(ARENA_MAPS).map((map) => `
                  <tr><th scope="row">${map.name}</th><td>${map.width} × ${map.depth}</td><td>${map.townRows * map.townColumns} 座</td><td>${map.baseVision}</td><td>${map.elixirCap}</td></tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div>
            <h3>操作</h3>
            <p>移动端默认 60° 俯视，可在小地图下方选择 45°、60°、75° 或 90°。单指拖动可平移地图，双指捏合可缩放。手牌可以横向滑动，选中卡牌后轻点战场放置棋子。</p>
            <p>鼠标左键或右键拖动可平移地图，按住 Shift 并用左键拖动可旋转视角，滚轮缩放。选中卡牌后，单击战场部署棋子。</p>
            <p>小地图下方的「视图居中」回到地图中心，「主基地居中」聚焦己方主基地。</p>
            <p>左上角小地图的下方是己方半场。菱形标记主基地，空心圆标记城镇。敌方棋子进入当前视野时才显示。</p>
            <p>鼠标悬停在棋子上可查看单位名称。触屏上未选牌时，轻点棋子查看名称。</p>
            <p>右上角的「全屏」可切换显示模式。移动设备进入全屏后会尝试锁定横屏，浏览器限制方向锁定时可手动横屏。</p>
            <p>对局按所选阵营播放不同的原创进行曲。右上角的扬声器按钮同时控制音效和背景音乐。</p>
          </div>
        </div>
      </section>
      <section id="guide-cards" class="guide-cards" hidden>
        <p>每手 ${HAND_SIZE} 张牌，用完补满，也可消耗 ${HAND_REROLL_COST} 行动点刷新。主基地升级时免费换牌，发牌按当前等级开放的星级均分概率。单张卡牌最多花费 ${MAX_UNIT_COST} 行动点。</p>
        <p>点击卡牌查看游戏参数、武器简介和装备记录。</p>
        <details class="guide-stat-legend">
          <summary>属性图例</summary>
          <ul>${(Object.keys(statLabels) as Array<keyof typeof statLabels>).map((symbol) => `
            <li class="icon-label">${icon(symbol)} <span>${legendLabels[symbol] ?? statLabels[symbol]}</span></li>
          `).join('')}</ul>
        </details>
        <div class="guide-filters" role="group" aria-label="筛选卡牌">
          <label>星级
            <select data-guide-filter="stars">
              <option value="">全部星级</option>
              ${Array.from({ length: MAX_UNIT_STARS }, (_, index) => index + 1).map((stars) =>
                `<option value="${stars}">${stars} 星</option>`).join('')}
            </select>
          </label>
          <label>卡牌类型
            <select data-guide-filter="card-type">
              <option value="">全部类型</option>
              ${Object.entries(CARD_TYPE_LABELS).map(([type, label]) => `<option value="${type}">${label}</option>`).join('')}
            </select>
          </label>
          <label>兵种
            <select data-guide-filter="type">
              <option value="">全部兵种</option>
              ${Object.entries(catalogTypes).map(([type, label]) => `<option value="${type}">${label}</option>`).join('')}
            </select>
          </label>
          <label>阵营
            <select data-guide-filter="team">
              <option value="">全部阵营</option>
              ${catalogTeams.map(([team, name]) => `<option value="${team}">${name}</option>`).join('')}
            </select>
          </label>
          <button type="button" class="guide-filter-reset">重置筛选</button>
        </div>
        <p class="guide-filter-status" role="status"></p>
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
  const briefRules = guide.querySelector<HTMLElement>('#guide-quick-rules')!;
  const detailedRules = guide.querySelector<HTMLElement>('#guide-detailed-rules')!;
  const briefButton = guide.querySelector<HTMLButtonElement>('[aria-controls="guide-quick-rules"]')!;
  const detailedButton = guide.querySelector<HTMLButtonElement>('[aria-controls="guide-detailed-rules"]')!;
  const starsFilter = guide.querySelector<HTMLSelectElement>('[data-guide-filter="stars"]')!;
  const cardTypeFilter = guide.querySelector<HTMLSelectElement>('[data-guide-filter="card-type"]')!;
  const typeFilter = guide.querySelector<HTMLSelectElement>('[data-guide-filter="type"]')!;
  const teamFilter = guide.querySelector<HTMLSelectElement>('[data-guide-filter="team"]')!;
  const filterStatus = guide.querySelector<HTMLElement>('.guide-filter-status')!;
  const filters = [starsFilter, cardTypeFilter, typeFilter, teamFilter];
  let groups: CatalogGroup[] = [];

  const showDetailedRules = (visible: boolean) => {
    briefRules.hidden = visible;
    detailedRules.hidden = !visible;
    briefButton.setAttribute('aria-pressed', String(!visible));
    detailedButton.setAttribute('aria-pressed', String(visible));
    content.scrollTop = 0;
  };
  briefButton.addEventListener('click', () => showDetailedRules(false));
  detailedButton.addEventListener('click', () => showDetailedRules(true));

  const showCards = (visible: boolean) => {
    rules.hidden = visible;
    cards.hidden = !visible;
    rulesButton.setAttribute('aria-pressed', String(!visible));
    cardsButton.setAttribute('aria-pressed', String(visible));
    content.scrollTop = 0;
  };

  const applyFilters = () => {
    const stars = starsFilter.value;
    const cardType = cardTypeFilter.value;
    const type = typeFilter.value;
    const team = teamFilter.value;
    let total = 0;
    for (const group of groups) {
      let count = 0;
      for (const entry of group.entries) {
        const matches = (!team || team === group.team) && (!stars || stars === entry.stars)
          && (!cardType || cardType === entry.cardType) && (!type || type === entry.type);
        entry.el.hidden = !matches;
        if (matches) count++;
      }
      group.section.hidden = count === 0;
      total += count;
    }
    filterStatus.textContent = total ? `显示 ${total} 张卡牌`
      : groups.some((group) => group.entries.length > 0) ? '没有符合筛选条件的卡牌' : '暂无卡牌';
  };

  for (const filter of filters) filter.addEventListener('change', applyFilters);
  guide.querySelector('.guide-filter-reset')!.addEventListener('click', () => {
    for (const filter of filters) filter.value = '';
    applyFilters();
  });

  rulesButton.addEventListener('click', () => showCards(false));
  cardsButton.addEventListener('click', () => {
    if (!groups.length) {
      groups = catalogTeams.map(([team, name]) => {
        const section = document.createElement('section');
        section.dataset.team = team;
        const title = document.createElement('h3');
        title.id = `guide-catalog-${team}`;
        title.textContent = name;
        section.setAttribute('aria-labelledby', title.id);
        const grid = document.createElement('div');
        grid.className = 'guide-card-grid';
        const entries = getCardDefs(team).map((card) => makeCardEntry(card, team, artwork, () => showCardDetails(card, team)));
        grid.append(...entries.map((entry) => entry.el));
        section.append(title, grid);
        catalog.append(section);
        return { section, team, entries };
      });
    }
    showCards(true);
    applyFilters();
  });
  trigger.addEventListener('click', () => {
    groups = [];
    catalog.replaceChildren();
    for (const filter of filters) filter.value = '';
    showCards(false);
    guide.showModal();
  });
  root.append(guide);
  const showCardDetails = mountCardDetails(root, artwork);
}

function makeCardEntry(card: CardDef, team: Team, artwork: CardArtwork, showDetails: () => void): CatalogEntry {
  const cardType = getCardType(card);
  const effect = isEffectCard(card);
  const entry = document.createElement('article');
  entry.className = 'guide-card';
  entry.dataset.cardType = cardType;

  const portrait = artwork.create(effect ? card.id : card.model, team);
  const title = document.createElement('h4');
  const displayName = getCardDisplayName(card);
  title.textContent = displayName;
  const label = document.createElement('span');
  label.className = 'guide-card-type';
  label.textContent = CARD_TYPE_LABELS[cardType];
  const heading = document.createElement('div');
  heading.append(title, label);
  const header = document.createElement('header');
  header.append(portrait, heading);

  const openDetails = document.createElement('button');
  openDetails.className = 'guide-card-hit';
  openDetails.type = 'button';
  openDetails.setAttribute('aria-label', `查看${displayName}详情`);
  openDetails.setAttribute('aria-haspopup', 'dialog');
  entry.addEventListener('click', showDetails);

  entry.append(header, makeStats(card), openDetails);
  return {
    el: entry,
    stars: String(card.stars),
    cardType,
    type: effect ? 'effect' : card.airDefense ? 'airDefense' : pieceFamily(card.model),
  };
}

function unitStats(card: UnitDef): GuideStat[] {
  const fields: GuideStat[] = [
    ['star', card.stars, ' 星'],
    ['heart', card.hp],
    ['battle', card.damage],
    ['shield', card.armor],
    ['pierce', card.armorPen],
    ['range', card.range],
    ['target-altitude', card.maxTargetAltitude],
    ['cadence', card.attackSpeed, '/s'],
    ['eye', card.visionRange],
    ['move', card.speed ?? 2.2, '/s'],
    ['bolt', card.cost],
    ['tag', card.pieceType],
    ['altitude', card.flightAltitude],
    ['center', card.attackPriority],
    ['timer', card.deploymentTime, 's'],
  ];
  if (isFighterDesign(card.model)) fields.unshift(['range', FIGHTER_PATROL_RADIUS, '', '盘旋半径']);
  if (targetsOnlyAir(card)) fields.unshift(['bow', isAirDefenseInfantry(card.model) ? '仅直升机' : '仅对空']);
  return fields;
}

function makeStats(card: CardDef, compact = true): HTMLDListElement {
  const stats = document.createElement('dl');
  const fields: GuideStat[] = isEffectCard(card) ? [
    ['star', card.stars, ' 星'],
    ['bolt', card.cost],
    ['battle', card.damage, '', '固定伤害'],
    ['range', MISSILE_BLAST_DIAMETER, '', '爆炸直径'],
    ['move', card.speed, '/s', '速度'],
    ['center', card.maxDeviation, '', '圆锥精度'],
  ] : unitStats(card);
  if (!compact) fields.unshift(['tag', CARD_TYPE_LABELS[getCardType(card)], '', '卡牌类型']);
  for (const [symbol, value, suffix = '', label = statLabels[symbol]] of fields) {
    if (value === 0 || value === '0' || (compact && value === '')) continue;
    const field = document.createElement('div');
    if (compact) field.title = `${label} ${value}${suffix}`;
    const term = document.createElement('dt');
    term.innerHTML = icon(symbol);
    const text = document.createElement('span');
    if (compact) text.className = 'guide-stat-label';
    text.textContent = label;
    term.append(text);
    const detail = document.createElement('dd');
    detail.textContent = value === '' ? '无' : `${value}${suffix}`;
    field.append(term, detail);
    stats.append(field);
  }
  return stats;
}

function mountCardDetails(root: HTMLElement, artwork: CardArtwork): (card: CardDef, team: Team) => void {
  const dialog = document.createElement('dialog');
  dialog.className = 'game-guide guide-unit-details';
  dialog.setAttribute('aria-labelledby', 'guide-unit-title');
  dialog.innerHTML = `
    <div class="guide-header">
      <h2 id="guide-unit-title"></h2>
      <form method="dialog"><button class="icon-label" type="submit" autofocus>${icon('close')} <span>返回卡牌</span></button></form>
    </div>
    <div class="guide-content guide-unit-content">
      <figure class="guide-unit-model">
        <div class="guide-model-view" role="region" aria-label="卡牌模型"></div>
        <figcaption id="guide-model-help">拖动模型，或聚焦后按方向键旋转</figcaption>
      </figure>
      <section class="guide-unit-stats" aria-labelledby="guide-unit-stats-title">
        <h3 id="guide-unit-stats-title">游戏参数</h3>
      </section>
      <section class="guide-unit-overview" aria-labelledby="guide-unit-overview-title">
        <h3 id="guide-unit-overview-title">武器简介</h3>
        <p class="guide-weapon-description"></p>
        <p class="guide-equipment-record">
          <strong>装备记录</strong> <span></span>
          <a href="" target="_blank" rel="noreferrer" aria-label="查看装备记录来源" hidden>来源</a>
        </p>
      </section>
    </div>
  `;

  const title = dialog.querySelector<HTMLElement>('#guide-unit-title')!;
  const content = dialog.querySelector<HTMLElement>('.guide-unit-content')!;
  const surface = dialog.querySelector<HTMLElement>('.guide-model-view')!;
  const stats = dialog.querySelector<HTMLElement>('.guide-unit-stats')!;
  const description = dialog.querySelector<HTMLElement>('.guide-weapon-description')!;
  const history = dialog.querySelector<HTMLElement>('.guide-equipment-record span')!;
  const source = dialog.querySelector<HTMLAnchorElement>('.guide-equipment-record a')!;
  const preview = new UnitModelPreview(surface, dialog.querySelector<HTMLElement>('#guide-model-help')!);
  let portrait: HTMLImageElement | undefined;
  dialog.addEventListener('close', () => {
    if (!dialog.open) preview.hide();
  });
  root.append(dialog);

  return (card, team) => {
    const model = isEffectCard(card) ? card.id : card.model;
    title.textContent = getCardDisplayName(card);
    dialog.dataset.team = team;
    stats.querySelector('dl')?.remove();
    stats.append(makeStats(card, false));
    description.textContent = getWeaponDescription(card);
    const [milestone, url] = getEquipmentRecord(card);
    history.textContent = milestone;
    source.hidden = url === undefined;
    if (url) source.href = url;
    else source.removeAttribute('href');
    portrait?.remove();
    portrait = artwork.create(model, team);
    portrait.alt = `${card.name}模型预览`;
    surface.prepend(portrait);
    dialog.showModal();
    content.scrollTop = 0;
    preview.show(model, team);
  };
}
