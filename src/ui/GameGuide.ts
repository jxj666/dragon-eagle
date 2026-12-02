import { ARENA_MAPS, BASE_PROGRESSION, BATTLE, ELIXIR, MAIN_BASE_HP, OCCUPY, TOWN_MIN_SPACING, TOWN_VISION_RADIUS, getCardDefs, getUnitDefs } from '../config';
import type { Team, UnitDef } from '../config';
import { AIR_DEFENSE_DEPLOYMENT_TIME, MAX_UNIT_STARS, MIN_HELICOPTER_STARS, RECON_STARS } from '../data/EditorData';
import { CARD_TYPE_LABELS, EFFECT_CARDS, getCardType, MISSILE_BLAST_DIAMETER, isEffectCard } from '../data/EffectCards';
import type { CardDef, CardModel, CardType } from '../data/EffectCards';
import { AIRCRAFT_PATROL_RADIUS, detectionMultiplier, GROUND_ATTACK_ALTITUDE_OFFSET, isAirDefenseInfantry, isAntiTankInfantry, isGroundAttackFighter, isPatrolAircraft, pieceFamily, targetsOnlyAir } from '../models/PieceDesign';
import { icon } from './Icons';
import { getCardDisplayName } from './CardIdentity';
import { getWeaponDescription } from './UnitDescriptions';
import {
  bindTranslation, cardTypeName, localized, localizedOption, mapNames, teamNames, translationAttrs, type Translation,
} from './Language';
import { UnitModelPreview } from './UnitModelPreview';
import './GameGuide.css';

const statLabels = {
  heart: ['生命', 'Health'], battle: ['攻击', 'Attack'], 'fixed-damage': ['固定伤害', 'Fixed damage'],
  shield: ['装甲', 'Armor'], pierce: ['破甲', 'Penetration'], range: ['射程', 'Range'], 'blast-diameter': ['爆炸直径', 'Blast diameter'],
  'target-altitude': ['射高', 'Target ceiling'], cadence: ['攻速', 'Fire rate'], eye: ['视野', 'Vision'], move: ['移动速度', 'Move speed'],
  bolt: ['费用', 'Cost'], tag: ['单位类型', 'Unit type'], center: ['优先攻击', 'Target priority'], 'impact-accuracy': ['圆锥精度', 'Accuracy cone'],
  timer: ['部署时间', 'Setup time'], altitude: ['飞行高度', 'Altitude'], star: ['星级', 'Stars'], bow: ['攻击目标', 'Targets'],
  stealth: ['隐身系数', 'Detection factor'],
} satisfies Record<string, Translation>;

const catalogTeams = ['ally', 'enemy'] as const;
const catalogTypes = {
  infantry: ['步兵', 'Infantry'], lightVehicle: ['越野车', 'Utility Vehicles'], tank: ['坦克', 'Tanks'],
  ifv: ['战车', 'Fighting Vehicles'], artillery: ['火炮', 'Artillery'], helicopter: ['直升机', 'Helicopters'],
  fighter: ['战斗机', 'Fighters'], recon: ['侦察机', 'Recon Aircraft'], airDefense: ['防空', 'Air Defense'], effect: ['导弹效果', 'Missile Effects'],
} satisfies Record<ReturnType<typeof pieceFamily> | 'effect', Translation>;

type StatValue = string | number | Translation;
type GuideStat = readonly [symbol: keyof typeof statLabels, value: StatValue, suffix?: string | Translation, label?: Translation];

function asTranslation(value: StatValue): Translation {
  return typeof value === 'number' || typeof value === 'string' ? [String(value), String(value)] : value;
}

function unitClass(value: string): Translation {
  if (value === '兵') return [value, 'Infantry'];
  if (value === '甲') return [value, 'Armor'];
  if (value === '空') return [value, 'Air'];
  return [value, value];
}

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

export function mountGameGuide(root: HTMLElement, trigger: HTMLButtonElement): void {
  const guide = document.createElement('dialog');
  guide.className = 'game-guide';
  guide.setAttribute('aria-labelledby', 'guide-title');
  guide.innerHTML = `
    <div class="guide-header">
      <h2 id="guide-title">${localized("玩法字典", "Game Guide")}</h2>
      <form method="dialog"><button class="icon-label" type="submit" autofocus>${icon('close')} <span>${localized("关闭", "Close")}</span></button></form>
    </div>
    <div class="guide-nav" role="group" ${translationAttrs("aria-label", "字典内容", "Guide sections")}>
      <button type="button" data-guide-view="rules" aria-controls="guide-rules" aria-pressed="true">${localized("玩法", "Rules")}</button>
      <button type="button" data-guide-view="cards" aria-controls="guide-cards" aria-pressed="false">${localized("卡牌", "Cards")}</button>
    </div>
    <div class="guide-content">
      <section id="guide-rules" class="guide-rules">
        <div class="guide-rules-mode" role="group" ${translationAttrs("aria-label", "玩法介绍模式", "Rules detail")}>
          <button type="button" aria-controls="guide-quick-rules" aria-pressed="true">${localized("简略", "Quick")}</button>
          <button type="button" aria-controls="guide-detailed-rules" aria-pressed="false">${localized("详细", "Detailed")}</button>
        </div>
        <div id="guide-quick-rules" class="guide-rule-panels">
          <div>
            <h3>${localized("开局", "Getting Started")}</h3>
            <ul class="guide-quick-steps">
              <li>${localized("选地图大小和电脑难度。", "Choose a map size and AI difficulty.")}</li>
              <li>${localized(
                `选 ${BASE_PROGRESSION.startLevel}–${BASE_PROGRESSION.maxLevel} 星起步，双方从同一等级开始。`,
                `Choose ${BASE_PROGRESSION.startLevel}–${BASE_PROGRESSION.maxLevel} starting stars. Both sides start at the same HQ level.`,
              )}</li>
              <li>${localized("选龙方或鹰方开战。", "Choose Dragon or Eagle to start.")}</li>
            </ul>
          </div>
          <div>
            <h3>${localized("出牌", "Playing Cards")}</h3>
            <ul class="guide-quick-steps">
              <li>${localized("选一张牌，再点战场部署。", "Select a card, then click or tap the battlefield to deploy it.")}</li>
              <li>${localized("卡面数字是出牌费用。行动点会自动恢复。", "The number on the card is its cost. Action points regenerate automatically.")}</li>
              <li>${localized(
                '点击星级按钮选牌。点「升本」解锁下一档，按钮数字是升级费用。',
                'Use the star buttons to browse cards. Upgrade HQ to unlock the next tier. The button shows its cost.',
              )}</li>
            </ul>
          </div>
          <div>
            <h3>${localized("卡牌类型", "Card Types")}</h3>
            <ul class="guide-quick-steps">
              <li>${localized("普通卡的单位到达落点后会自行移动和作战。", "Standard units move and fight on their own after reaching their destination.")}</li>
              <li>${localized("驻留卡的单位会在指定位置驻守或盘旋。", "Stationary units hold position or circle the designated area.")}</li>
              <li>${localized("导弹效果卡会在落点附近爆炸，也可能伤到友军。", "Missile effect cards explode near the target and can hit friendly forces.")}</li>
            </ul>
          </div>
          <div>
            <h3>${localized("城镇与胜负", "Towns and Victory")}</h3>
            <ul class="guide-quick-steps">
              <li>${localized("城镇开局都是中立的，派地面单位过去争夺。", "All towns start neutral. Send ground units to capture them.")}</li>
              <li>${localized("占领城镇，获得视野并加快行动点恢复。", "Captured towns provide vision and speed up action point recovery.")}</li>
              <li>${localized("大型市镇的行动点加成更高，小地图上用方框标记。", "Large towns grant more action points and appear as squares on the minimap.")}</li>
              <li>${localized("摧毁敌方主基地即可获胜。", "Destroy the enemy HQ to win.")}</li>
            </ul>
          </div>
          <div>
            <h3>${localized("查看战场", "Viewing the Battlefield")}</h3>
            <ul class="guide-quick-steps">
              <li>${localized("拖动可平移战场，用鼠标滚轮或双指捏合缩放。使用小地图旁的「视角」切换角度。", "Drag to pan. Scroll or pinch to zoom. Use the angle control next to the minimap to change the view.")}</li>
              <li>${localized("小地图上，菱形是主基地，圆圈是普通城镇，虚线框是镜头范围。", "On the minimap, diamonds mark HQs, circles mark ordinary towns, and the dashed outline shows the camera view.")}</li>
              <li>${localized('小地图上的实心圆、方形和三角分别代表步兵、车辆和飞机。', 'Solid circles, squares and triangles on the minimap mark infantry, vehicles and aircraft.')}</li>
              <li>${localized("鼠标悬停可看单位和地标名称，手机可在未选牌时轻点模型。", "Hover to see unit or landmark names. On touchscreens, tap a model with no card selected.")}</li>
            </ul>
          </div>
        </div>
        <div id="guide-detailed-rules" class="guide-rule-panels" hidden>
          <div>
            <h3>${localized("部署与交战", "Deployment and Combat")}</h3>
            <p>${localized(
              `选一张单位牌，再点击战场指定落点。地面棋子点到城镇或主基地时，箭头移到建筑外侧。棋子沿落点的横坐标从己方主基地横线入场，普通棋子通常在到达或途中被命中后自主行动。入场后的前 ${BATTLE.spawnProtection} 秒免疫伤害。`,
              `Select a unit card and choose a destination. Ground markers snap outside towns and HQs. Units enter along the row of your HQ at the destination’s horizontal coordinate. Mobile units usually act independently after arriving or taking fire. Units are immune to damage for ${BATTLE.spawnProtection}s after entering.`,
            )}</p>
            <p>${localized(
              '所有步兵卡默认从 1 星解锁，每张派出 1 人。普通步兵和防空步兵默认 1 费，反坦克步兵和狙击兵默认 2 费。ZBL-08、斯特赖克、04A 和 M2 步战车从 2 星解锁。',
              'All infantry cards unlock at level 1 by default and deploy one soldier each. Standard and air defense infantry cost 1 AP. Anti-tank infantry and snipers cost 2 AP. The ZBL-08, Stryker, Type 04A, and M2 unlock at level 2.',
            )}</p>
            <p>${localized(
              "开局时整张战场地图都已探索。当前视野内保持清晰，视野以外覆盖半透明灰雾。敌方棋子只在当前视野内显示。",
              "The whole board starts explored. Current vision is clear, while areas outside it are covered by translucent fog. Enemy units appear only within current vision.",
            )}</p>
            <p>${localized(
              "射程按水平距离计算，射高是能攻击的目标高度上限。默认直升机的飞行高度和射高均为 10，可以对地和对空。普通地面棋子的默认射高为 0，会略过超过射高的敌机，继续移动或攻击其他可交战的目标。",
              "Range measures horizontal distance. Target ceiling is the highest altitude a unit can attack. Helicopters normally fly at altitude 10 and can attack targets up to that height. Ordinary ground units have a ceiling of 0 and continue to act when enemies fly above it.",
            )}</p>
            <p>${localized("普通地面棋子被高于自身射高的直升机命中时，照常部署、推进、占领或对地交战。伤害和入场保护仍按原规则结算。", "Ordinary ground units continue their orders when hit by helicopters they cannot reach. Damage and spawn protection still apply.")}</p>
            <p>${localized("直升机可飞越据点和地面棋子。部署结束后，追击附近的可攻击敌军，或向敌方主基地推进。", "Helicopters can fly over sites and ground units. After deployment they pursue nearby targets they can attack or advance toward the enemy HQ.")}</p>
            <p>${localized(
              `歼-10 和 F-16 是 3 星驻留卡，以选定落点为圆心按半径 ${AIRCRAFT_PATROL_RADIUS} 盘旋。常规版发射空对空导弹。对地版飞行高度低 ${GROUND_ATTACK_ALTITUDE_OFFSET}，只用火箭打击地面单位和主基地。防空车辆可以反制战机。`,
              `The J-10 and F-16 are 3-star stationary cards that patrol in a circle of radius ${AIRCRAFT_PATROL_RADIUS}. Standard variants fire air-to-air missiles. Ground Attack variants fly ${GROUND_ATTACK_ALTITUDE_OFFSET} unit lower and fire rockets at ground units and HQs. Air defense vehicles can engage either variant.`,
            )}</p>
            <p>${localized(
              '歼轰-7A 飞豹和 F-117A 夜鹰是 4 星对地驻留卡。两机盘旋时只打击地面单位和主基地，单发伤害更高。夜鹰的隐身系数为 0.6。',
              'The JH-7A Flying Leopard and F-117A Nighthawk are 4-star stationary cards. While circling, they deal heavier hits to ground units and HQs. The Nighthawk has a detection factor of 0.6.',
            )}</p>
            <p>${localized('战斗机和侦察机可选地图边沿作为盘旋中心，航线可以飞出棋盘。', 'Fighters and recon aircraft can patrol around a point on the map edge. Their orbit may extend beyond the battlefield.')}</p>
            <p>${localized(
              '探测距离为观察者视野乘以隐身系数。视野为 10 时，歼-20 和 F-22 在 5 格内被发现，歼-35A、F-35A 和 F-117A 在 6 格内被发现。地面迷雾按完整视野展开。',
              'Multiply an observer’s vision by the detection factor. With 10 vision, the J-20 and F-22 are detected at 5 units, while the J-35A, F-35A and F-117A are detected at 6. Terrain fog uses the full vision radius.',
            )}</p>
            <p>${localized(
              `歼侦-8F 和 U-2 都是 ${RECON_STARS} 星、1 费的侦察机，按半径 ${AIRCRAFT_PATROL_RADIUS} 盘旋并提供共享视野。歼侦-8F 更快，视野 15。U-2 飞得更高，视野 18。侦察机没有攻击能力，也不参与城镇占领。`,
              `The JZ-8F and U-2 are ${RECON_STARS}-star recon aircraft costing 1 AP. They orbit at radius ${AIRCRAFT_PATROL_RADIUS} and share vision. The JZ-8F is faster and has 15 vision. The U-2 flies higher and has 18 vision. Neither aircraft attacks or captures towns.`,
            )}</p>
            <p>${localized("直升机发射火箭弹，默认优先攻击视野和攻击范围内的敌方直升机，其次攻击其他可交战目标。", "Helicopters fire rockets and prioritize enemy helicopters they can see and reach before engaging other targets.")}</p>
            <p>${localized(
              "普通防空卡接敌时停下架设，失去目标后收起并继续行进。防空步兵只攻击直升机，自行高炮单发伤害较低，野战伴随防空单发伤害居中。",
              "Standard air defense units stop and set up to fire, then pack up and move on once they lose their target. Air defense infantry can target only helicopters. Mobile guns deal light damage, and escort air defense deals moderate damage.",
            )}</p>
            <p>${localized(
              `M777 榴弹炮与驻留防空卡抵达落点后架设驻守。红旗-16F 和爱国者是 3 星中程防空，红旗-9 和「台风」是 5 星远程防空。防空架设时间为 ${AIR_DEFENSE_DEPLOYMENT_TIME.min}–${AIR_DEFENSE_DEPLOYMENT_TIME.max} 秒。`,
              `The M777 and stationary air defense units set up and hold position on arrival. The HQ-16F and Patriot are 3-star medium-range units. The HQ-9 and Typhon are 5-star long-range units. Air defense setup takes ${AIR_DEFENSE_DEPLOYMENT_TIME.min}–${AIR_DEFENSE_DEPLOYMENT_TIME.max}s.`,
            )}</p>
            <p>${localized(
              "普通棋子发现射程和射高内的可见敌军时停下交战。可自主移动的棋子优先向较近的城镇或敌军移动，持续受阻时会在附近寻找绕行路线。",
              "Units stop to fight visible enemies within range and below their target ceiling. Mobile units head toward nearby towns or enemies and look for a local detour when blocked.",
            )}</p>
            <p>${localized(
              "默认步枪和机枪射击间隔较短、单发伤害较低。坦克炮和榴弹炮单发伤害较高，射击间隔也较长。各类武器有不同的开火与命中音效。",
              "Rifles and machine guns fire frequently for light damage. Tank guns and howitzers fire more slowly for heavier damage. Weapon types have distinct firing and impact sounds.",
            )}</p>
            <p>${localized(
              `有部署时间的普通棋子接敌时停下架设，失去攻击目标后用相同时间收起。每次开火按破甲基数的 ${BATTLE.minPenetrationMultiplier}–${BATTLE.maxPenetrationMultiplier} 倍随机计算。命中时，破甲达到目标装甲则造成面板伤害，低于目标装甲则造成 1 点伤害。`,
              `Standard units with a setup time stop to prepare before firing and take the same time to pack up. Each shot multiplies penetration by a random factor between ${BATTLE.minPenetrationMultiplier} and ${BATTLE.maxPenetrationMultiplier}. A shot does its listed damage if penetration meets the target’s armor, or 1 damage otherwise.`,
            )}</p>
            <p>${localized(
              "反坦克步兵优先攻击地面装甲单位，索敌和追击时跳过所有步兵。狙击兵的默认破甲高于普通步兵，优先攻击步兵，命中时直接造成面板伤害。其他目标按普通破甲规则结算。",
              "Anti-tank infantry prioritize ground armor and skip infantry when choosing whom to attack or pursue. Snipers have higher base penetration than standard infantry. They prioritize infantry and deal their listed damage against them. Other targets use the standard penetration rule.",
            )}</p>
          </div>
          <div>
            <h3>${localized("占领与胜利", "Capture and Victory")}</h3>
            <p>${localized(
              "只有已完成部署的地面棋子能占领城镇。占领范围按与城镇中心的水平距离计算。M777 在范围内完成架设后即可参与争夺。",
              "Only deployed ground units can capture towns. The capture radius is measured horizontally from the town center. An M777 can help capture after it finishes setting up inside that radius.",
            )}</p>
            <p>${localized(
              `所有城镇开局均为灰旗中立。连续争夺中立城镇 ${OCCUPY.townStageTime} 秒即可占领。敌方城镇需先经过 ${OCCUPY.townStageTime} 秒转为中立，再占领。己方城镇提供视野和行动点加成。`,
              `Towns start neutral. A neutral town takes ${OCCUPY.townStageTime}s to capture. An enemy town first needs ${OCCUPY.townStageTime}s to turn neutral, then must be captured. Friendly towns provide vision and bonus action points.`,
            )}</p>
            <p>${localized(
              `可自主移动的棋子会接近城镇附近可攻击的敌军。普通城镇的接敌距离为 ${OCCUPY.townEngageDistance}，大型市镇的接敌距离随占地扩大。`,
              `Mobile ground units move to engage targets near towns. The engagement distance is ${OCCUPY.townEngageDistance} units at ordinary towns and increases with the footprint of large towns.`,
            )}</p>
            <p>${localized(
              "敌方地面部队进入占领范围、范围内发生地面交战，或占领部队与可反击的敌机交战时，当前阶段的占领计时归零。空中棋子经过和独立的空战期间，占领照常计时。",
              "Enemy ground units in the capture zone, ground combat, or capturers fighting an aircraft they can return fire against will reset the timer. Flyovers and air-to-air combat leave the timer running.",
            )}</p>
            <p>${localized(
              `每方主基地有 ${MAIN_BASE_HP} 点生命值。降至 60% 时起火，降至 30% 时部分帐篷塌陷。界面只显示己方血条。可攻击地面的棋子优先攻击射程内的敌军，其次攻击敌方主基地。摧毁敌方主基地即可获胜。`,
              `Each HQ has ${MAIN_BASE_HP} health. It catches fire at 60% and one tent partly collapses at 30%. Health bars appear only for friendly units and the friendly HQ. Units that can attack ground targets prioritize enemies in range, then the enemy HQ. Destroying the enemy HQ wins the match.`,
            )}</p>
          </div>
          <div>
            <h3>${localized("导弹效果牌", "Missile Effect Cards")}</h3>
            <p>${localized(
              `主基地达到 ${EFFECT_CARDS.ally.stars} 级后可在该星级选择导弹效果牌。花费 ${EFFECT_CARDS.ally.cost} 行动点选定瞄准点，导弹从己方主基地横线飞出。内圈标示爆炸半径，外圈标示考虑落点偏移后可能波及的最大范围。`,
              `Missile cards unlock at HQ level ${EFFECT_CARDS.ally.stars}. Choose one from that tier and spend ${EFFECT_CARDS.ally.cost} AP to launch from the row of your HQ. The inner circle shows blast radius. The outer circle includes the maximum spread.`,
            )}</p>
            <p>${localized(
              `圆锥精度表示实际落点到瞄准点的最大偏移。东风-11 高抛飞行，速度 ${EFFECT_CARDS.ally.speed}/s，圆锥精度 ${EFFECT_CARDS.ally.maxDeviation}（0–${EFFECT_CARDS.ally.maxDeviation} 随机）。战斧低空飞行，速度 ${EFFECT_CARDS.enemy.speed}/s，圆锥精度 ${EFFECT_CARDS.enemy.maxDeviation}（0–${EFFECT_CARDS.enemy.maxDeviation} 随机）。`,
              `The accuracy cone is the maximum offset from the aim point. The high-arc DF-11 travels at ${EFFECT_CARDS.ally.speed}/s with an offset of 0–${EFFECT_CARDS.ally.maxDeviation}. The low-flying Tomahawk travels at ${EFFECT_CARDS.enemy.speed}/s with an offset of 0–${EFFECT_CARDS.enemy.maxDeviation}.`,
            )}</p>
            <p>${localized(
              `爆炸直径为 ${MISSILE_BLAST_DIAMETER} 个世界单位，对范围内的双方地面棋子、城镇和主基地造成 ${EFFECT_CARDS.ally.damage} 点固定伤害，直接扣减生命值。空中棋子保持安全，地面棋子的入场保护照常生效。双方主基地同时归零时为平局。`,
              `The blast is ${MISSILE_BLAST_DIAMETER} units across and deals ${EFFECT_CARDS.ally.damage} fixed damage to ground units, towns and HQs on both sides. Aircraft are safe and ground spawn protection still applies. Both HQs falling together is a draw.`,
            )}</p>
          </div>
          <div>
            <h3>${localized("基地升级与选牌", "HQ Upgrades and Card Tiers")}</h3>
            <p>${localized(
              `开战前可选 ${BASE_PROGRESSION.startLevel}–${BASE_PROGRESSION.maxLevel} 星起步，默认 1 星。双方的大帐篷上以数字标记基地等级。升至 2、3、4、5 星分别需要 ${BASE_PROGRESSION.upgradeCosts.join('、')} 个行动点。`,
              `Choose ${BASE_PROGRESSION.startLevel}–${BASE_PROGRESSION.maxLevel} starting stars before the match, with 1 star selected by default. Numbers on the large tents show HQ levels. Upgrading to 2, 3, 4 or 5 stars costs ${BASE_PROGRESSION.upgradeCosts.join(', ')} AP respectively.`,
            )}</p>
            <p>${localized(
              '星级按钮显示该档的所有卡牌。主基地升到对应等级后即可选用，已解锁的低星卡也可以继续部署。每次出牌扣除对应行动点，成功部署后卡牌保留在列表中。',
              'Each star button shows all cards in its tier. Your HQ level unlocks that tier and all lower tiers. Deployment spends the card’s AP cost and keeps the card available to play again.',
            )}</p>
            <p>${localized(`直升机最低为 ${MIN_HELICOPTER_STARS} 星，主基地达到对应等级后即可选择。`, `Helicopters start at ${MIN_HELICOPTER_STARS} stars and unlock when the HQ reaches their tier.`)}</p>
          </div>
          <div>
            <h3>${localized("地图与行动点", "Maps and Action Points")}</h3>
            <p>${localized("开战界面默认选择小型地图和简单的敌人。难度越高，敌人越频繁地出牌，也更倾向于选择适合当前战况的牌。", "The default setup is a small map and an easy opponent. Higher difficulties play more often and favor cards better suited to the situation.")}</p>
            <p>${localized(
              `每个半场按城镇数划分为等大的区域，每块在远离边沿的位置随机生成一座城镇。任意两座城镇的中心至少相距 ${TOWN_MIN_SPACING} 个世界单位。城镇视野半径为 ${TOWN_VISION_RADIUS}。浅坡、树林、农房和羊群仅作场景装饰。`,
              `Each side is divided into equal town regions. One town appears away from the edges of each region. Town centers are at least ${TOWN_MIN_SPACING} units apart. A town’s vision radius is ${TOWN_VISION_RADIUS}. Gentle slopes, groves, farmhouses, and sheep are scenery.`,
            )}</p>
            <p>${localized(
              `小型、中型、大型地图每个半场分别有 ${ARENA_MAPS.small.largeTownsPerSide}、${ARENA_MAPS.medium.largeTownsPerSide}、${ARENA_MAPS.large.largeTownsPerSide} 座大型市镇。大型市镇采用 3 × 3 格布局，旗杆居中。`,
              `Small, medium and large maps have ${ARENA_MAPS.small.largeTownsPerSide}, ${ARENA_MAPS.medium.largeTownsPerSide} and ${ARENA_MAPS.large.largeTownsPerSide} large towns per side respectively. Large towns use a 3 × 3 layout with a central flag.`,
            )}</p>
            <p>${localized(
              `开局有 ${ELIXIR.start} 个行动点，基础速度为每 ${1 / ELIXIR.regenPerSec} 秒获得 1 个行动点，可无限累积。每占领一座普通城镇增加基础速度的 ${ELIXIR.bonusPerTown * 100}%，每座大型市镇增加 ${ELIXIR.bonusPerLargeTown * 100}%。`,
              `You start with ${ELIXIR.start} action points and gain 1 point every ${1 / ELIXIR.regenPerSec}s at the base rate, with no cap. Each captured ordinary town adds ${ELIXIR.bonusPerTown * 100}% of the base rate. Each large town adds ${ELIXIR.bonusPerLargeTown * 100}%.`,
            )}</p>
            <table class="guide-map-table">
              <thead><tr><th scope="col">${localized("地图", "Map")}</th><th scope="col">${localized("尺寸（宽 × 深）", "Size (W × D)")}</th><th scope="col">${localized("每半场城镇", "Towns per side")}</th><th scope="col">${localized("主基地视野半径", "HQ vision radius")}</th></tr></thead>
              <tbody>
                ${(Object.keys(ARENA_MAPS) as Array<keyof typeof ARENA_MAPS>).map((size) => {
                  const map = ARENA_MAPS[size];
                  return `<tr><th scope="row">${localized(...mapNames[size])}</th><td>${map.width} × ${map.depth}</td><td>${map.townRows * map.townColumns}</td><td>${map.baseVision}</td></tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div>
            <h3>${localized("操作", "Controls")}</h3>
            <p>${localized(
              "移动端和桌面端均可点击小地图旁的眼睛图标和度数，选择 30°、45°、60°、75°、90°。默认 60°，90° 为正俯视。",
              "On mobile and desktop, select 30°, 45°, 60°, 75° or 90° with the angle control next to the minimap. The default is 60°. At 90° you see the map from directly above.",
            )}</p>
            <p>${localized(
              "手机上单指拖动可平移地图，双指捏合可缩放。横滑卡牌列表可查看更多卡牌，选中后轻点战场部署。",
              "On touchscreens, drag with one finger to pan and pinch to zoom. Swipe the card list sideways to see more cards. Select one and tap the battlefield to deploy it.",
            )}</p>
            <p>${localized(
              "鼠标左键或右键拖动可平移地图，按住 Shift 并用左键拖动可旋转视角，滚轮缩放。选中卡牌后，单击战场部署棋子。",
              "Drag with either mouse button to pan. Hold Shift and drag with the left button to rotate. Scroll to zoom. Select a card and click the battlefield to deploy it.",
            )}</p>
            <p>${localized("小地图下方的「视图居中」回到地图中心，「主基地居中」聚焦己方主基地。", "Center map returns to the map center. Center HQ focuses on your headquarters.")}</p>
            <p>${localized("左上角小地图的下方是己方半场。菱形标记主基地，空心圆标记普通城镇，方框标记大型市镇。虚线框标示镜头范围，随平移、缩放和视角变化。敌方棋子进入当前视野时才显示。", "Your half is at the bottom of the minimap. Diamonds mark HQs, circles mark ordinary towns, and squares mark large towns. The dashed camera outline follows pans, zooms, and angle changes. Enemy units appear only within current vision.")}</p>
            <p>${localized("鼠标悬停在棋子上可查看单位名称。触屏上未选牌时，轻点棋子查看名称。", "Hover over a unit to see its name. On touchscreens, tap it with no card selected.")}</p>
            <p>${localized(
              "右上角的「全屏」可切换显示模式。移动设备进入全屏后会尝试锁定横屏，浏览器限制方向锁定时可手动横屏。",
              "Use the top-right fullscreen button to change display mode. Fullscreen tries to lock mobile devices in landscape. If the browser restricts orientation lock, rotate the device manually.",
            )}</p>
            <p>${localized('战场音效只来自屏幕可见范围，飞机攻击以导弹飞行声为主。右上角的扬声器按钮同时控制音效和阵营背景音乐。', 'Battlefield sounds play only for sources in view. Aircraft attacks emphasize missile flight. The speaker button controls sound effects and the faction’s background music.')}</p>
          </div>
        </div>
      </section>
      <section id="guide-cards" class="guide-cards" hidden>
        <p>${localized(
          '对局中用星级按钮查看和选择已解锁的卡牌。卡牌费用按能力设定，从 1 个行动点起，无上限。',
          'Use the star buttons to browse unlocked cards during a match. Cards cost at least 1 AP, with no upper limit. Costs reflect each card’s abilities.',
        )}</p>
        <p>${localized("点击卡牌查看游戏参数、武器简介和 3D 模型。", "Select a card to view its game stats, equipment overview and 3D model.")}</p>
        <details class="guide-stat-legend">
          <summary>${localized("属性图例", "Stat Legend")}</summary>
          <ul>${(Object.keys(statLabels) as Array<keyof typeof statLabels>).map((symbol) => `
            <li class="icon-label">${icon(symbol)} ${symbol === 'move' ? localized('速度', 'Speed') : localized(...statLabels[symbol])}</li>
          `).join('')}</ul>
        </details>
        <div class="guide-filters" role="group" ${translationAttrs("aria-label", "筛选卡牌", "Filter cards")}>
          <label>${localized("星级", "Stars")}
            <select data-guide-filter="stars">
              ${localizedOption("", "全部星级", "All stars")}
              ${Array.from({ length: MAX_UNIT_STARS }, (_, index) => index + 1).map((stars) =>
                localizedOption(String(stars), `${stars} 星`, `${stars}★`)).join('')}
            </select>
          </label>
          <label>${localized("卡牌类型", "Card Type")}
            <select data-guide-filter="card-type">
              ${localizedOption("", "全部类型", "All card types")}
              ${(Object.keys(CARD_TYPE_LABELS) as CardType[]).map((type) => localizedOption(type, cardTypeName(type, 'zh'), cardTypeName(type, 'en'))).join('')}
            </select>
          </label>
          <label>${localized("兵种", "Unit Class")}
            <select data-guide-filter="type">
              ${localizedOption("", "全部兵种", "All units")}
              ${Object.entries(catalogTypes).map(([type, names]) => localizedOption(type, ...names)).join('')}
            </select>
          </label>
          <label>${localized("阵营", "Faction")}
            <select data-guide-filter="team">
              ${localizedOption("", "全部阵营", "Both factions")}
              ${catalogTeams.map((team) => localizedOption(team, ...teamNames[team])).join('')}
            </select>
          </label>
          <button type="button" class="guide-filter-reset">${localized("重置筛选", "Reset filters")}</button>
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
  let roster: UnitDef[][] = [];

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
    if (total) bindTranslation(filterStatus, 'text', `显示 ${total} 张卡牌`, `Showing ${total} ${total === 1 ? 'card' : 'cards'}`);
    else if (groups.some((group) => group.entries.length > 0)) bindTranslation(filterStatus, 'text', '没有符合筛选条件的卡牌', 'No cards match these filters');
    else bindTranslation(filterStatus, 'text', '暂无卡牌', 'No cards available');
  };

  for (const filter of filters) filter.addEventListener('change', applyFilters);
  guide.querySelector('.guide-filter-reset')!.addEventListener('click', () => {
    for (const filter of filters) filter.value = '';
    applyFilters();
  });

  rulesButton.addEventListener('click', () => showCards(false));
  cardsButton.addEventListener('click', () => {
    const currentRoster = catalogTeams.map(getUnitDefs);
    if (currentRoster.some((units, index) => units !== roster[index])) {
      roster = currentRoster;
      catalog.replaceChildren();
      groups = catalogTeams.map((team) => {
        const section = document.createElement('section');
        section.dataset.team = team;
        const title = document.createElement('h3');
        title.id = `guide-catalog-${team}`;
        bindTranslation(title, 'text', ...teamNames[team]);
        section.setAttribute('aria-labelledby', title.id);
        const grid = document.createElement('div');
        grid.className = 'guide-card-grid';
        const entries = getCardDefs(team).map((card) => makeCardEntry(card, () => showCardDetails(card, team)));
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
    if (guide.open) return;
    for (const filter of filters) filter.value = '';
    showCards(false);
    guide.showModal();
  });
  root.append(guide);
  const showCardDetails = mountCardDetails(root);
}

function catalogPortrait(model: CardModel, loading: 'lazy' | 'eager'): HTMLImageElement {
  const portrait = new Image(128, 156);
  portrait.loading = loading;
  portrait.decoding = 'async';
  portrait.className = 'card-art';
  portrait.alt = '';
  portrait.draggable = false;
  portrait.src = `${import.meta.env.BASE_URL}card-thumbnails/${model}.webp`;
  return portrait;
}

function makeCardEntry(card: CardDef, showDetails: () => void): CatalogEntry {
  const cardType = getCardType(card);
  const effect = isEffectCard(card);
  const entry = document.createElement('article');
  entry.className = 'guide-card';
  entry.dataset.cardType = cardType;

  const portrait = catalogPortrait(effect ? card.id : card.model, 'lazy');
  const title = document.createElement('h4');
  const chineseName = getCardDisplayName(card, 'zh');
  const englishName = getCardDisplayName(card, 'en');
  bindTranslation(title, 'text', chineseName, englishName);
  const label = document.createElement('span');
  label.className = 'guide-card-type';
  bindTranslation(label, 'text', cardTypeName(cardType, 'zh'), cardTypeName(cardType, 'en'));
  const heading = document.createElement('div');
  heading.append(title, label);
  const header = document.createElement('header');
  header.append(portrait, heading);

  const openDetails = document.createElement('button');
  openDetails.className = 'guide-card-hit';
  openDetails.type = 'button';
  bindTranslation(openDetails, 'aria-label', `查看${chineseName}详情`, `View ${englishName} details`);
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
    ['heart', card.hp],
    ['battle', card.damage],
    ['shield', card.armor],
    ['pierce', card.armorPen],
    ['range', card.range],
    ['target-altitude', card.maxTargetAltitude],
    ['cadence', card.attackSpeed, '/s'],
    ['eye', card.visionRange],
    ['move', card.speed ?? 2.2, '/s'],
    ['tag', unitClass(card.pieceType)],
    ['altitude', card.flightAltitude],
    ['center', unitClass(card.attackPriority)],
    ['timer', card.deploymentTime, 's'],
  ];
  if (isPatrolAircraft(card.model)) fields.unshift(['range', AIRCRAFT_PATROL_RADIUS, '', ['盘旋半径', 'Patrol radius']]);
  const detection = detectionMultiplier(card.model);
  if (detection < 1) fields.unshift(['stealth', detection]);
  if (card.damage === 0) fields.unshift(['bow', ['无攻击', 'Unarmed']]);
  else if (isGroundAttackFighter(card.model)) fields.unshift(['bow', ['仅对地', 'Ground only']]);
  else if (targetsOnlyAir(card)) fields.unshift(['bow', isAirDefenseInfantry(card.model) ? ['仅直升机', 'Helicopters only'] : ['仅对空', 'Air only']]);
  else if (isAntiTankInfantry(card.model)) fields.unshift(['bow', ['步兵除外', 'Excludes infantry']]);
  return fields;
}

function makeStats(card: CardDef, compact = true): HTMLDListElement {
  const stats = document.createElement('dl');
  const specificFields: GuideStat[] = isEffectCard(card) ? [
    ['fixed-damage', card.damage],
    ['blast-diameter', MISSILE_BLAST_DIAMETER],
    ['move', card.speed, '/s', ['速度', 'Speed']],
    ['impact-accuracy', card.maxDeviation],
  ] : unitStats(card);
  const fields: GuideStat[] = [['star', card.stars, [' 星', '★']], ['bolt', card.cost], ...specificFields];
  const type = getCardType(card);
  if (!compact) fields.unshift(['tag', [cardTypeName(type, 'zh'), cardTypeName(type, 'en')], '', ['卡牌类型', 'Card type']]);
  for (const [symbol, value, suffix = '', label = statLabels[symbol]] of fields) {
    const [chinese, english] = asTranslation(value);
    if ((symbol !== 'bolt' && chinese === '0' && english === '0') || (compact && chinese === '' && english === '')) continue;
    const [zhSuffix, enSuffix] = asTranslation(suffix);
    const field = document.createElement('div');
    if (compact) bindTranslation(field, 'title', `${label[0]} ${chinese}${zhSuffix}`, `${label[1]} ${english}${enSuffix}`);
    const term = document.createElement('dt');
    term.innerHTML = icon(symbol);
    const text = document.createElement('span');
    if (compact) text.className = 'guide-stat-label';
    bindTranslation(text, 'text', ...label);
    term.append(text);
    const detail = document.createElement('dd');
    bindTranslation(detail, 'text', chinese === '' ? '无' : chinese + zhSuffix, english === '' ? 'None' : english + enSuffix);
    field.append(term, detail);
    stats.append(field);
  }
  return stats;
}

function mountCardDetails(root: HTMLElement): (card: CardDef, team: Team) => void {
  const dialog = document.createElement('dialog');
  dialog.className = 'game-guide guide-unit-details';
  dialog.setAttribute('aria-labelledby', 'guide-unit-title');
  dialog.innerHTML = `
    <div class="guide-header">
      <h2 id="guide-unit-title"></h2>
      <form method="dialog"><button class="icon-label" type="submit" autofocus>${icon('close')} <span>${localized("返回卡牌", "Back")}</span></button></form>
    </div>
    <div class="guide-content guide-unit-content">
      <figure class="guide-unit-model">
        <div class="guide-model-view" role="region" ${translationAttrs("aria-label", "卡牌模型", "Card model")}></div>
        <figcaption id="guide-model-help">${localized("拖动模型，或聚焦后按方向键旋转", "Drag the model or focus it and use the arrow keys")}</figcaption>
      </figure>
      <section class="guide-unit-stats" aria-labelledby="guide-unit-stats-title">
        <h3 id="guide-unit-stats-title">${localized("游戏参数", "Game Stats")}</h3>
      </section>
      <section class="guide-unit-overview" aria-labelledby="guide-unit-overview-title">
        <h3 id="guide-unit-overview-title">${localized("武器简介", "Equipment Overview")}</h3>
        <p class="guide-weapon-description"></p>
      </section>
    </div>
  `;

  const title = dialog.querySelector<HTMLElement>('#guide-unit-title')!;
  const content = dialog.querySelector<HTMLElement>('.guide-unit-content')!;
  const surface = dialog.querySelector<HTMLElement>('.guide-model-view')!;
  const stats = dialog.querySelector<HTMLElement>('.guide-unit-stats')!;
  const description = dialog.querySelector<HTMLElement>('.guide-weapon-description')!;
  const preview = new UnitModelPreview(surface, dialog.querySelector<HTMLElement>('#guide-model-help')!);
  let portrait: HTMLImageElement | undefined;
  dialog.addEventListener('close', () => {
    if (!dialog.open) preview.hide();
  });
  root.append(dialog);

  return (card, team) => {
    const model = isEffectCard(card) ? card.id : card.model;
    const chineseName = getCardDisplayName(card, 'zh');
    const englishName = getCardDisplayName(card, 'en');
    bindTranslation(title, 'text', chineseName, englishName);
    dialog.dataset.team = team;
    stats.querySelector('dl')?.remove();
    stats.append(makeStats(card, false));
    bindTranslation(description, 'text', getWeaponDescription(card, 'zh'), getWeaponDescription(card, 'en'));
    portrait?.remove();
    portrait = catalogPortrait(model, 'eager');
    surface.prepend(portrait);
    dialog.showModal();
    content.scrollTop = 0;
    preview.show(model, team);
  };
}
