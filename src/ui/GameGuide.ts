import { AI_DEPLOY_COOLDOWN, AI_TOWN_SEARCH_WAIT, ARENA_MAPS, BASE_PROGRESSION, BATTLE, ELIXIR, MAIN_BASE_HP, OCCUPY, TOWN_COVER_RADIUS, TOWN_MIN_SPACING, TOWN_VISION_RADIUS, getBaseUpgradeCost, getCardDefs, getUnitDefs } from '../config';
import type { ArenaMap, Team, UnitDef } from '../config';
import { AIR_DEFENSE_DEPLOYMENT_TIME, MAX_UNIT_STARS, MIN_HELICOPTER_STARS, RECON_STARS } from '../data/EditorData';
import { CARD_TYPE_LABELS, EFFECT_CARDS, getCardType, MISSILE_BLAST_DIAMETER, isEffectCard } from '../data/EffectCards';
import type { CardDef, CardModel, CardType, EffectCardDef } from '../data/EffectCards';
import { AIRCRAFT_PATROL_RADIUS, aircraftPatrolRadius, detectionMultiplier, GROUND_ATTACK_ALTITUDE_OFFSET, isAntiTankInfantry, isGroundAttackFighter, pieceFamily, STATIONARY_AIR_DEFENSE_CEILINGS, targetsOnlyAir, targetsOnlyVehicles } from '../models/PieceDesign';
import { icon } from './Icons';
import { getCardDisplayName } from './CardIdentity';
import { getWeaponDescription } from './UnitDescriptions';
import {
  bindTranslation, cardTypeName, localized, localizedOption, mapNames, teamNames, translationAttrs, type Translation,
} from './Language';
import { UnitModelPreview } from './UnitModelPreview';
import './GameGuide.css';

interface StatInfo {
  label: Translation;
  meaning: Translation;
}

const statInfo = {
  heart: { label: ['生命', 'Health'], meaning: ['棋子的最大生命值。生命降到 0 时会被移除。', 'Maximum health. A unit is removed when it reaches 0 health.'] },
  battle: { label: ['攻击', 'Attack'], meaning: ['打穿装甲时，每次命中的基础伤害。', 'Base damage per hit when the attack penetrates armor.'] },
  'fixed-damage': { label: ['爆炸基础伤害', 'Base blast damage'], meaning: ['导弹爆炸对命中的地面单位和建筑造成的基础伤害，忽略装甲。', 'Base damage to ground units and buildings caught in the blast, before town cover. It ignores armor.'] },
  shield: { label: ['装甲', 'Armor'], meaning: ['抵抗穿透的能力。敌方本次破甲低于装甲时，基础伤害降为 1。', 'Resistance to penetration. If an attack rolls below this armor value, its base damage falls to 1.'] },
  pierce: { label: ['破甲', 'Penetration'], meaning: ['每次命中用破甲值乘以随机倍率，与目标装甲比较。', 'Each hit multiplies this value by a random factor and compares the result with the target’s armor.'] },
  range: { label: ['射程', 'Range'], meaning: ['从棋子到目标的最大水平攻击距离。', 'Maximum horizontal distance from the unit to a target it can attack.'] },
  'blast-diameter': { label: ['爆炸直径', 'Blast diameter'], meaning: ['导弹实际落点周围的爆炸范围直径。', 'Diameter of the blast area around the missile’s actual impact point.'] },
  'target-altitude': { label: ['射高', 'Target ceiling'], meaning: ['武器可攻击的目标最高离地高度。', 'Maximum altitude at which this weapon can attack a target.'] },
  cadence: { label: ['攻速', 'Fire rate'], meaning: ['每秒可开火的次数。0.5 表示每两秒开火一次。', 'Shots per second. A value of 0.5 means one shot every two seconds.'] },
  eye: { label: ['视野', 'Vision'], meaning: ['棋子为己方提供的视野半径，也用于探测敌军。', 'The radius of sight this unit shares with its faction and uses to detect enemies.'] },
  move: { label: ['移动速度', 'Move speed'], meaning: ['晴天时棋子每秒移动的距离。', 'Distance traveled per second in clear weather.'] },
  bolt: { label: ['费用', 'Cost'], meaning: ['使用这张卡牌需要消耗的行动点。', 'Action points spent to play this card.'] },
  tag: { label: ['单位类型', 'Unit type'], meaning: ['影响索敌优先级的单位分类，例如步兵、车辆或空中单位。', 'A targeting category such as infantry, vehicles, or aircraft.'] },
  center: { label: ['优先攻击', 'Target priority'], meaning: ['射程内有多个可攻击目标时，优先攻击这一类型。', 'The target category favored when several valid targets are in range.'] },
  'impact-accuracy': { label: ['圆锥精度', 'Accuracy cone'], meaning: ['导弹实际落点与瞄准点之间的最大水平偏移。', 'Maximum horizontal offset between the aiming point and the missile’s actual impact point.'] },
  timer: { label: ['部署时间', 'Setup time'], meaning: ['棋子在行进和战斗姿态之间切换所需的时间。', 'Time needed to switch between travel and combat posture.'] },
  altitude: { label: ['飞行高度', 'Altitude'], meaning: ['空中棋子的离地高度，用于判断是否在敌方射高内。', 'The unit’s altitude above the board, used to check an enemy weapon’s target ceiling.'] },
  star: { label: ['星级', 'Stars'], meaning: ['解锁卡牌所需的主基地等级，也决定单位获得的城镇减伤。', 'HQ level needed to unlock the card. A unit’s stars also determine how much damage town cover absorbs.'] },
  bow: { label: ['攻击目标', 'Targets'], meaning: ['这件武器可以攻击的目标类别。', 'Target categories this weapon can engage.'] },
  stealth: { label: ['隐身系数', 'Detection factor'], meaning: ['敌方视野乘以这个系数，得到发现该单位的距离。数值越低越难发现。', 'Multiply enemy vision by this factor to get the distance at which it can detect this unit. Lower is harder to detect.'] },
  supply: { label: ['自持力', 'Endurance'], meaning: ['棋子入场时的自持力。耗尽后会自动撤回基地。', 'Endurance at deployment. When it runs out, the unit withdraws toward its HQ.'] },
  rain: { label: ['雨天抗性', 'Rain resistance'], meaning: ['每 1 点保留 10% 的晴天移速。抗性 10 时雨天保持全速。', 'Each point retains 10% of clear-weather move speed. A value of 10 means full speed in rain.'] },
} satisfies Record<string, StatInfo>;

const alternateStatInfo = {
  movementSupply: { label: ['行动损耗', 'Movement drain'], meaning: ['每移动一格消耗的自持力。直升机每秒的滞空消耗为飞行速度乘以行动损耗。', 'Endurance spent per unit of distance traveled. Helicopters spend their flight speed times their movement drain each second in the air.'] },
  attackSupply: { label: ['攻击损耗', 'Attack drain'], meaning: ['每开火一次消耗的自持力。', 'Endurance spent on each shot fired.'] },
  patrol: { label: ['盘旋半径', 'Patrol radius'], meaning: ['从所选部署点到飞机盘旋航线的距离。', 'Distance from the chosen deployment point to the aircraft’s patrol path.'] },
  missileSpeed: { label: ['飞行速度', 'Flight speed'], meaning: ['导弹每秒飞行的距离。', 'Distance the missile travels per second.'] },
  missileTrajectory: { label: ['飞行轨迹', 'Trajectory'], meaning: ['导弹抵达落点前的飞行方式。', 'How the missile flies to its impact point.'] },
  missileTargets: { label: ['攻击目标', 'Targets'], meaning: ['爆炸会伤及范围内双方的地面单位和建筑。', 'The blast can hit ground units and buildings on both sides.'] },
  cardType: { label: ['卡牌类型', 'Card type'], meaning: ['实线普通卡部署地面棋子和直升机，双线支援卡部署定翼机或发射导弹。', 'Solid-bordered standard cards deploy ground units and helicopters. Double-bordered support cards deploy fixed-wing aircraft or launch missiles.'] },
} satisfies Record<string, StatInfo>;

const catalogTeams = ['ally', 'enemy'] as const;
const catalogTypes = {
  infantry: ['步兵', 'Infantry'], lightVehicle: ['越野车', 'Utility Vehicles'], tank: ['坦克', 'Tanks'],
  ifv: ['战车', 'Fighting Vehicles'], artillery: ['火炮', 'Artillery'], helicopter: ['直升机', 'Helicopters'],
  fighter: ['战斗机', 'Fighters'], recon: ['侦察机', 'Recon Aircraft'], airDefense: ['防空', 'Air Defense'], missile: ['导弹', 'Missiles'],
} satisfies Record<ReturnType<typeof pieceFamily> | 'missile', Translation>;

type StatValue = string | number | Translation;
type GuideStat = readonly [symbol: keyof typeof statInfo, value: StatValue, suffix?: string | Translation, info?: StatInfo];

function asTranslation(value: StatValue): Translation {
  return typeof value === 'number' || typeof value === 'string' ? [String(value), String(value)] : value;
}

function unitClass(value: string): Translation {
  if (value === '兵') return [value, 'Infantry'];
  if (value === '车') return [value, 'Vehicle'];
  if (value === '空') return [value, 'Air'];
  return [value, value];
}

function upgradeCosts(arena: ArenaMap): string {
  const { startLevel, maxLevel } = BASE_PROGRESSION;
  return Array.from({ length: maxLevel - startLevel }, (_, index) => getBaseUpgradeCost(arena, startLevel + index)).join(' / ');
}

interface CatalogEntry {
  el: HTMLElement;
  stars: string;
  cost: number;
  cardType: CardType;
  type: keyof typeof catalogTypes;
}

interface CatalogGroup {
  section: HTMLElement;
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
              <li>${localized("实线普通卡部署地面单位和直升机，双线支援卡部署定翼机或发射导弹。", "Solid borders mark standard ground and helicopter cards. Double borders mark support cards for fixed-wing aircraft and missiles.")}</li>
              <li>${localized("点选或框选己方棋子，再点战场下令。", "Select a friendly unit or box-select several, then click or tap the battlefield to give the order.")}</li>
              <li>${localized("棋子到达后攻击射程内的敌军。蓝色自持力条耗尽时自动撤回基地。", "Units engage enemies in range on arrival. They withdraw toward HQ when the blue endurance bar empties.")}</li>
              <li>${localized("下雨时地面变暗，地面单位减速。", "Rain darkens the ground and slows ground units.")}</li>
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
              <li>${localized("横屏控件在右侧。手机竖屏把选兵区放在战场下方，其他控件放在上方。桌面鼠标停在战场边缘片刻可平移，触屏用单指平移、双指缩放。", "Controls are on the right in landscape. In portrait on phones, the cards and star selector are below the battlefield, with other controls above it. Hold the pointer near the edge briefly to pan, or drag and pinch on touchscreens.")}</li>
              <li>${localized("点小地图可把镜头移到该位置。", "Click or tap the minimap to center the camera there.")}</li>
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
              `选一张单位牌，再点击战场指定落点。地面棋子点到城镇或主基地时，箭头移到建筑外侧。棋子从己方主基地附近的地图边缘入场。地面棋子到达后驻守，直升机在落点悬停，定翼机围绕落点盘旋。入场后的前 ${BATTLE.spawnProtection} 秒免疫伤害。`,
              `Select a unit card and choose a destination. Ground markers snap outside towns and HQs. Units enter from the map edge near their HQ. Ground units hold on arrival, helicopters hover at the destination, and fixed-wing aircraft patrol around it. Units are immune to damage for ${BATTLE.spawnProtection}s after entering.`,
            )}</p>
            <p>${localized(
              '1 星只有步兵和机枪越野车。2、3 星地面牌以轮式车辆为主，4、5 星以履带车辆为主。每张步兵卡派出 1 人。',
              'Tier 1 contains infantry and armed utility vehicles. Ground cards are mostly wheeled at tiers 2 and 3 and mostly tracked at tiers 4 and 5. Each infantry card deploys one soldier.',
            )}</p>
            <p>${localized(
              "开局时整张战场地图都已探索。当前视野内保持清晰，视野以外覆盖半透明灰雾。敌方棋子只在当前视野内显示。",
              "The whole board starts explored. Current vision is clear, while areas outside it are covered by translucent fog. Enemy units appear only within current vision.",
            )}</p>
            <p>${localized(
              "射程按水平距离计算，射高是能攻击的目标高度上限。默认直升机的飞行高度和射高均为 10，可以对地和对空。普通地面棋子的默认射高为 0，会略过超过射高的敌机，继续移动或攻击其他可交战的目标。",
              "Range measures horizontal distance. Target ceiling is the highest altitude a unit can attack. Helicopters normally fly at altitude 10 and can attack targets up to that height. Ordinary ground units have a ceiling of 0 and continue to act when enemies fly above it.",
            )}</p>
            <p>${localized("行进中的棋子被命中时，若共享视野内的攻击者位于自身射程和射高内且可交战，棋子原地反击并取消原命令。其余情况继续按原命令前进。", "A unit hit while moving cancels its order and returns fire from its current position if the attacker is visible, in range and a valid target. Otherwise it keeps moving.")}</p>
            <p>${localized(
              '直升机可飞越据点和地面棋子。悬停时可转向交战，悬停与飞行的每秒自持力消耗相同。',
              'Helicopters can fly over sites and ground units. They can turn to engage targets while hovering. Hovering and forward flight spend the same endurance per second.',
            )}</p>
            <p>${localized('架设或收起武器时，棋子上方的阵营色圆点会闪烁。坦克先转动炮塔再开火。被击毁的棋子会留下残骸，10 秒内逐渐消失。', 'A faction-colored dot flashes while a unit sets up or packs up. Tank turrets turn before firing. Destroyed units leave wrecks that fade over 10 seconds.')}</p>
            <p>${localized(
              `歼-10 对空版和对地版均为 3 星。F-16 对空版为 3 星、对地版为 2 星。歼-8 是 2 星对空战机。这些战机以选定落点为圆心按半径 ${AIRCRAFT_PATROL_RADIUS} 盘旋。对空战机发射空对空导弹。对地版飞行高度低 ${GROUND_ATTACK_ALTITUDE_OFFSET}，只用火箭打击地面单位和主基地。`,
              `Both J-10 variants unlock at 3 stars. The F-16 unlocks at 3 stars for air-to-air combat and 2 stars for ground attack. The J-8 is a 2-star air-to-air fighter. These aircraft patrol in a circle of radius ${AIRCRAFT_PATROL_RADIUS}. Air-to-air aircraft fire missiles at other aircraft. Ground attack variants fly ${GROUND_ATTACK_ALTITUDE_OFFSET} unit lower and fire rockets at ground units and HQs.`,
            )}</p>
            <p>${localized(
              '鹰方 A-10 是 3 星、4 费对地攻击机，只攻击地面单位和主基地。',
              'The Eagle faction’s A-10 is a 3-star ground attack aircraft that costs 4 AP and targets ground units and HQs only.',
            )}</p>
            <p>${localized(
              '歼轰-7A 飞豹为 5 星，F-117A 夜鹰为 4 星，均消耗 5 个行动点。飞豹飞行速度更快，夜鹰单发伤害更高，隐身系数为 0.6。两机只打击地面单位和主基地。',
              'The JH-7A Flying Leopard unlocks at 5 stars and the F-117A Nighthawk at 4 stars. Each costs 5 AP. The Flying Leopard flies faster. The Nighthawk hits harder and has a detection factor of 0.6. Both target only ground units and HQs.',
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
              "机动防空在原地接敌时架设，失去目标后收起。防空步兵仅攻击射程和射高内的空中目标。2 星解锁 PGZ-09 和 M163，3 星解锁 625 型和复仇者，4 星解锁红旗-17 和 M-SHORAD。",
              "Mobile air defense units set up to fire while holding position and pack up when they lose the target. Air defense infantry targets only aircraft within range and below or at its altitude ceiling. Level 2 unlocks the PGZ-09 and M163. Level 3 unlocks the Type 625 and Avenger. Level 4 unlocks the HQ-17 and M-SHORAD.",
            )}</p>
            <p>${localized(
              `自行火炮、M777 榴弹炮及中远程防空抵达落点后架设。红旗-16F 和爱国者是 3 星、3 费中程防空，默认射高为 ${STATIONARY_AIR_DEFENSE_CEILINGS.medium}。红旗-9 和「台风」是 5 星远程防空，默认射高为 ${STATIONARY_AIR_DEFENSE_CEILINGS.long}。防空架设时间为 ${AIR_DEFENSE_DEPLOYMENT_TIME.min}–${AIR_DEFENSE_DEPLOYMENT_TIME.max} 秒。`,
              `Self-propelled artillery, the M777, and medium- and long-range air defense set up when they arrive. The HQ-16F and Patriot are 3-star medium-range units costing 3 AP each, with a default target ceiling of ${STATIONARY_AIR_DEFENSE_CEILINGS.medium}. The HQ-9 and Typhon are 5-star long-range units with a default ceiling of ${STATIONARY_AIR_DEFENSE_CEILINGS.long}. Air defense setup takes ${AIR_DEFENSE_DEPLOYMENT_TIME.min}–${AIR_DEFENSE_DEPLOYMENT_TIME.max} seconds.`,
            )}</p>
            <p>${localized(
              "待命、悬停或盘旋中的棋子会自动攻击射程内的可见目标。目标离开时，棋子守住当前位置或盘旋航线。",
              "Units holding position, hovering or circling automatically engage visible targets in range. They keep their position or patrol path when a target moves away.",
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
              "反坦克步兵优先攻击地面装甲单位，索敌时跳过所有步兵。狙击兵的默认破甲高于普通步兵，优先攻击步兵，命中时直接造成面板伤害。其他目标按普通破甲规则结算。",
              "Anti-tank infantry prioritize ground armor and skip infantry when choosing whom to attack. Snipers have higher base penetration than standard infantry. They prioritize infantry and deal their listed damage against them. Other targets use the standard penetration rule.",
            )}</p>
          </div>
          <div>
            <h3>${localized("占领与胜利", "Capture and Victory")}</h3>
            <p>${localized(
              `地面和空中棋子在己方城镇中心 ${TOWN_COVER_RADIUS} 格内，每次受击按自身星级减免 1–5 点伤害。减伤可降至 0 点实际伤害，多座城镇的减伤不叠加。`,
              `Ground units and aircraft within ${TOWN_COVER_RADIUS} units of a friendly town's center take 1–5 less damage per hit, based on the unit's stars. Damage can fall to zero. Cover from multiple towns does not stack.`,
            )}</p>
            <p>${localized(
              `只有已完成部署的地面棋子能占领城镇。占领半径从城镇中心算起，普通城镇为 ${OCCUPY.siteRadius}，大型市镇为 ${OCCUPY.largeTownRadius}。`,
              `Only deployed ground units can capture towns. The capture radius is ${OCCUPY.siteRadius} units for regular towns and ${OCCUPY.largeTownRadius} for large towns, measured from the center.`,
            )}</p>
            <p>${localized(
              `所有城镇开局均为灰旗中立。连续争夺中立城镇 ${OCCUPY.townStageTime} 秒即可占领。敌方城镇需先经过 ${OCCUPY.townStageTime} 秒转为中立，再占领。己方城镇提供视野和行动点加成。`,
              `Towns start neutral. A neutral town takes ${OCCUPY.townStageTime}s to capture. An enemy town first needs ${OCCUPY.townStageTime}s to turn neutral, then must be captured. Friendly towns provide vision and bonus action points.`,
            )}</p>
            <p>${localized(
              '双方小地图上的城镇图标会在占领过程中和归属改变后短暂明暗闪烁。',
              'Town icons pulse on the minimap during capture and briefly after ownership changes.',
            )}</p>
            <p>${localized(
              "敌方地面部队进入占领范围、范围内发生地面交战，或占领部队与可反击的敌机交战时，当前阶段的占领计时归零。空中棋子经过和独立的空战期间，占领照常计时。",
              "Enemy ground units in the capture zone, ground combat, or capturers fighting an aircraft they can return fire against will reset the timer. Flyovers and air-to-air combat leave the timer running.",
            )}</p>
            <p>${localized(
              `每方主基地有 ${MAIN_BASE_HP} 点生命值。降至 60% 时起火，降至 30% 时两座小帐篷完全塌陷。生命归零时，大帐篷塌陷，旗帜撤下。界面只显示己方血条。能攻击建筑的棋子优先攻击射程内的敌军，其次攻击敌方主基地。摧毁敌方主基地即可获胜。`,
              `Each HQ has ${MAIN_BASE_HP} health. It catches fire at 60% and both small tents collapse at 30%. At zero health the main tent collapses and the flag is removed. Health bars appear only for friendly units and HQs. Units that can attack structures prioritize enemies in range, then the enemy HQ. Destroying the enemy HQ wins.`,
            )}</p>
          </div>
          <div>
            <h3>${localized("自持力与天气", "Endurance and Weather")}</h3>
            <p>${localized(
              "己方棋子的血条按剩余血量显示为短、中、长三档。蓝条显示剩余自持力。直升机按滞空时间扣除，其他棋子按移动距离扣除，开火另按发扣除。耗尽后棋子会自行撤到主基地附近的边缘，成功撤离返还 50% 行动点。",
              "Friendly health bars have three lengths based on remaining health. The blue bar shows endurance. Helicopters spend it by time in the air, and other units spend it by distance traveled. Shots have a separate cost. At zero endurance, units withdraw to the edge near their HQ. A successful withdrawal refunds 50% of the card cost.",
            )}</p>
            <p>${localized(
              "雨天随机出现。雨线逐渐淡入或淡出，地面颜色同步渐变。雨天抗性 3、6、9 分别对应步兵、轮式和履带单位的 30%、60%、90% 移速。飞机和导弹保持全速。",
              "Rain arrives at random intervals. Rain fades in and out as the ground gradually changes color. Rain resistance 3, 6, and 9 means 30%, 60%, and 90% movement speed for infantry, wheeled, and tracked units. Aircraft and missiles retain full speed.",
            )}</p>
          </div>
          <div>
            <h3>${localized("导弹支援卡", "Missile Support Cards")}</h3>
            <p>${localized(
              `主基地达到 ${EFFECT_CARDS.ally.stars} 级后可在该星级选择导弹支援卡。花费 ${EFFECT_CARDS.ally.cost} 行动点选定瞄准点，导弹从己方主基地横线飞出。内圈标示爆炸半径，外圈标示考虑落点偏移后可能波及的最大范围。`,
              `Missile cards unlock at HQ level ${EFFECT_CARDS.ally.stars}. Choose one from that tier and spend ${EFFECT_CARDS.ally.cost} AP to launch from the row of your HQ. The inner circle shows blast radius. The outer circle includes the maximum spread.`,
            )}</p>
            <p>${localized(
              `圆锥精度表示实际落点到瞄准点的最大偏移。东风-11 高抛飞行，每秒飞行 ${EFFECT_CARDS.ally.speed} 格，圆锥精度 ${EFFECT_CARDS.ally.maxDeviation}（0–${EFFECT_CARDS.ally.maxDeviation} 随机）。战斧低空飞行，每秒飞行 ${EFFECT_CARDS.enemy.speed} 格，圆锥精度 ${EFFECT_CARDS.enemy.maxDeviation}（0–${EFFECT_CARDS.enemy.maxDeviation} 随机）。`,
              `The accuracy cone is the maximum offset from the aim point. The high-arc DF-11 travels ${EFFECT_CARDS.ally.speed} units per second with an offset of 0–${EFFECT_CARDS.ally.maxDeviation}. The low-flying Tomahawk travels ${EFFECT_CARDS.enemy.speed} units per second with an offset of 0–${EFFECT_CARDS.enemy.maxDeviation}.`,
            )}</p>
            <p>${localized(
              `爆炸直径为 ${MISSILE_BLAST_DIAMETER} 个世界单位，对双方命中的地面棋子、城镇和主基地造成 ${EFFECT_CARDS.ally.damage} 点基础伤害。地面棋子的入场保护和城镇减伤照常生效。空中棋子免受爆炸伤害。双方主基地同时归零时为平局。`,
              `The blast is ${MISSILE_BLAST_DIAMETER} units across and deals ${EFFECT_CARDS.ally.damage} base damage to ground units, towns, and HQs on both sides. Spawn protection and town cover still apply to ground units. Aircraft are unaffected. Both HQs falling together is a draw.`,
            )}</p>
          </div>
          <div>
            <h3>${localized("基地升级与选牌", "HQ Upgrades and Card Tiers")}</h3>
            <p>${localized(
              `开战前可选 ${BASE_PROGRESSION.startLevel}–${BASE_PROGRESSION.maxLevel} 星起步，默认 1 星。大帐篷上的数字表示基地等级。升至 2、3、4、5 星时，小型地图分别花费 ${upgradeCosts(ARENA_MAPS.small)} 点，中型地图花费 ${upgradeCosts(ARENA_MAPS.medium)} 点，大型地图花费 ${upgradeCosts(ARENA_MAPS.large)} 点。`,
              `Choose ${BASE_PROGRESSION.startLevel}–${BASE_PROGRESSION.maxLevel} starting stars before the match. Large tents show HQ levels. Upgrading to 2, 3, 4, and 5 stars costs ${upgradeCosts(ARENA_MAPS.small)} AP on small maps, ${upgradeCosts(ARENA_MAPS.medium)} on medium maps, and ${upgradeCosts(ARENA_MAPS.large)} on large maps.`,
            )}</p>
            <p>${localized(
              '星级按钮显示该档的所有卡牌，当前档位以金色高亮。主基地升到对应等级后即可选用，已解锁的低星卡也可以继续部署。每次出牌扣除对应行动点，成功部署后卡牌保留在列表中。',
              'Each star button shows all cards in its tier. The current tier is highlighted in gold. Your HQ level unlocks that tier and all lower tiers. Deployment spends the card’s AP cost and keeps the card available to play again.',
            )}</p>
            <p>${localized(`直升机最低为 ${MIN_HELICOPTER_STARS} 星，主基地达到对应等级后即可选择。`, `Helicopters start at ${MIN_HELICOPTER_STARS} stars and unlock when the HQ reaches their tier.`)}</p>
          </div>
          <div>
            <h3>${localized("地图与行动点", "Maps and Action Points")}</h3>
            <p>${localized("开战界面默认选择小型地图和简单敌人。三档电脑与玩家使用相同的行动点和战斗规则。", "The default is a small map and an Easy opponent. All three difficulties share the player's action point and combat rules.")}</p>
            <p>${localized(
              `简单、中等、冷酷电脑在每次成功出牌或重新部署后，分别冷却 ${AI_DEPLOY_COOLDOWN.easy}、${AI_DEPLOY_COOLDOWN.normal}、${AI_DEPLOY_COOLDOWN.hard} 秒。`,
              `After a successful card play or redeployment, Easy, Normal, and Hard wait at least ${AI_DEPLOY_COOLDOWN.easy}, ${AI_DEPLOY_COOLDOWN.normal}, and ${AI_DEPLOY_COOLDOWN.hard} seconds, respectively.`,
            )}</p>
            <p>${localized(
              `三档电脑的地面棋子在非己方城镇的占领范围内完成部署后，若连续 ${AI_TOWN_SEARCH_WAIT} 秒没有开始占领，电脑会派一枚待命棋子绕城搜索一周。发现射程内可交战的敌军或城镇开始占领时，结束搜索。`,
              `On any difficulty, if capture has not started ${AI_TOWN_SEARCH_WAIT} seconds after an AI ground unit deploys within capture range of a town it does not own, the AI sends one idle unit to sweep around the town. The sweep ends when the unit can engage a visible enemy within range or capture begins.`,
            )}</p>
            <ul class="guide-quick-steps">
              <li>${localized("简单：较慢出牌，优先占领附近城镇，较晚升本。主基地告急时会调兵支援。", "Easy plays at a slower pace, captures nearby towns, and upgrades later. It repositions units to defend its HQ when needed.")}</li>
              <li>${localized("中等：争夺高收益城镇，增援受威胁的据点，并按兵种选克制牌。", "Normal contests valuable towns, reinforces threatened sites, and picks counters.")}</li>
              <li>${localized("冷酷：更快调动部队，优先争夺大型市镇。选落点时会考虑射程、敌方火力和自持力，控制半数城镇后可提前攻打敌方主基地。", "Hard repositions faster and prioritizes large towns. It weighs range, enemy fire, and endurance when choosing positions, and can attack the enemy HQ once it holds half the towns.")}</li>
            </ul>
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
              "手机上单指拖动可平移地图，双指捏合可缩放。点击升本旁的「框选」后用单指拖框，选中后自动恢复平移。右栏手牌每行三张，可纵向滚动。底部手牌可横滑。",
              "On touchscreens, drag with one finger to pan and pinch to zoom. Tap Box select beside Upgrade, then drag with one finger. Panning resumes after a successful selection. The right panel shows three cards per row and scrolls vertically. Swipe horizontally when the cards are below the battlefield.",
            )}</p>
            <p>${localized(
              "鼠标在战场边缘区内停留 66 毫秒后开始平移，指针切换为移动图标。边缘区以视图宽度的 10% 计算，越贴边越快，离开边缘区或按下鼠标键时停止。中键拖动地图，右键朝目标方向拖动可快速平移，方向键也可平移。左键拖动框选，按住 Shift 并用左键拖动旋转，滚轮缩放。",
              "Hold the pointer in the battlefield edge zone for 66 ms to pan. The zone extends inward by 10% of the battlefield view width. The pointer changes to a move icon while edge panning is active. Panning speeds up closer to the edge and stops when you leave that area or press a mouse button. Middle-drag to grab the map, right-drag in the direction you want to pan faster, or use the arrow keys. Left-drag to box-select, Shift-left-drag to rotate, and use the wheel to zoom.",
            )}</p>
            <p>${localized("框选后，点战场下令，成功后自动取消选中。箭头指向落点。武装定翼机的内圈是盘旋航线，外圈是最大攻击范围。直升机在落点显示射程圈。", "After box-selecting, click or tap the battlefield to send the selected units and clear the selection. The arrow marks the destination. For armed fixed-wing aircraft, the inner circle shows the patrol path and the outer circle shows maximum attack reach. Helicopters show their attack range from the destination.")}</p>
            <p>${localized("点击小地图以点击处为镜头中心，选中的棋子会保持选中。「主基地居中」聚焦己方主基地。", "Click or tap the minimap to center the camera on that point. Selected units stay selected. Center HQ focuses on your headquarters.")}</p>
            <p>${localized("小地图的下方是己方半场。菱形标记主基地，空心圆标记普通城镇，方框标记大型市镇。虚线框标示镜头范围，随平移、缩放和视角变化。敌方棋子进入当前视野时才显示。", "Your half is at the bottom of the minimap. Diamonds mark HQs, circles mark ordinary towns, and squares mark large towns. The dashed camera outline follows pans, zooms, and angle changes. Enemy units appear only within current vision.")}</p>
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
          <ul>${(Object.keys(statInfo) as Array<keyof typeof statInfo>).map((symbol) => {
            const { label, meaning } = statInfo[symbol];
            return `<li class="icon-label" ${translationAttrs('title', ...meaning)}>
              ${icon(symbol)} ${localized(...label)}
            </li>`;
          }).join('')}</ul>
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
          <label>${localized("费用", "Cost")}
            <select data-guide-filter="cost">
              ${localizedOption("", "全部费用", "All costs")}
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
  const costFilter = guide.querySelector<HTMLSelectElement>('[data-guide-filter="cost"]')!;
  const filterStatus = guide.querySelector<HTMLElement>('.guide-filter-status')!;
  const filters = [starsFilter, cardTypeFilter, typeFilter, costFilter];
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
    const cost = Number(costFilter.value);
    let total = 0;
    for (const group of groups) {
      let count = 0;
      for (const entry of group.entries) {
        const matches = (!cost || cost === entry.cost) && (!stars || stars === entry.stars)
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
        const entries = getCardDefs(team)
          .sort((first, second) => first.stars - second.stars)
          .map((card) => makeCardEntry(card, () => showCardDetails(card, team)));
        grid.append(...entries.map((entry) => entry.el));
        section.append(title, grid);
        catalog.append(section);
        return { section, entries };
      });
      const previousCost = Number(costFilter.value);
      const costs = [...new Set(groups.flatMap((group) => group.entries.map((entry) => entry.cost)))].sort((a, b) => a - b);
      costFilter.innerHTML = localizedOption('', '全部费用', 'All costs') +
        costs.map((cost) => localizedOption(String(cost), `${cost} 点`, `${cost} AP`)).join('');
      costFilter.value = costs.includes(previousCost) ? String(previousCost) : '';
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
  entry.classList.toggle('guide-missile-card', effect);
  entry.dataset.cardType = cardType;

  const portrait = catalogPortrait(effect ? card.id : card.model, 'lazy');
  const title = document.createElement('h4');
  const chineseName = getCardDisplayName(card, 'zh');
  const englishName = getCardDisplayName(card, 'en');
  bindTranslation(title, 'text', chineseName, englishName);
  const header = document.createElement('header');
  header.append(portrait, title);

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
    cost: card.cost,
    cardType,
    type: effect ? 'missile' : card.airDefense ? 'airDefense' : pieceFamily(card.model),
  };
}

function unitCardSummary(card: UnitDef): GuideStat[] {
  return [
    ['heart', card.hp],
    ['battle', card.damage],
    ['pierce', card.armorPen],
    ['shield', card.armor],
    ['range', card.range],
    ['move', card.speed ?? 2.2, '', { ...statInfo.move, label: ['移速', 'Move speed'] }],
    ['supply', card.supply],
  ];
}

function unitDetailStats(card: UnitDef): GuideStat[] {
  const fields: GuideStat[] = [
    ['heart', card.hp],
    ['battle', card.damage],
    ['shield', card.armor],
    ['pierce', card.armorPen],
    ['range', card.range],
    ['target-altitude', card.maxTargetAltitude],
    ['cadence', card.attackSpeed],
    ['eye', card.visionRange],
    ['move', card.speed ?? 2.2],
    ['tag', unitClass(card.pieceType)],
    ['altitude', card.flightAltitude],
    ['center', unitClass(card.attackPriority)],
    ['timer', card.deploymentTime],
    ['supply', card.supply],
    ['move', card.moveSupply, '', alternateStatInfo.movementSupply],
    ['battle', card.attackSupply, '', alternateStatInfo.attackSupply],
    ['rain', card.rainResistance],
  ];
  const patrolRadius = aircraftPatrolRadius(card);
  if (patrolRadius > 0) fields.unshift(['range', patrolRadius, '', alternateStatInfo.patrol]);
  const detection = detectionMultiplier(card.model);
  if (detection < 1) fields.unshift(['stealth', detection]);
  if (card.damage === 0) fields.unshift(['bow', ['无攻击', 'Unarmed']]);
  else if (targetsOnlyVehicles(card.model)) fields.unshift(['bow', ['仅车辆', 'Vehicles only']]);
  else if (isGroundAttackFighter(card.model)) fields.unshift(['bow', ['仅对地', 'Ground only']]);
  else if (targetsOnlyAir(card)) fields.unshift(['bow', ['仅对空', 'Air only']]);
  else if (isAntiTankInfantry(card.model)) fields.unshift(['bow', ['步兵除外', 'Excludes infantry']]);
  return fields;
}

function missileStats(card: EffectCardDef, compact: boolean): GuideStat[] {
  const highArc = card.id === 'df11';
  const trajectory: Translation = highArc
    ? ['高抛', compact ? 'High' : 'High arc']
    : ['低空', compact ? 'Low' : 'Low flight'];
  return [
    ['fixed-damage', card.damage],
    ['blast-diameter', MISSILE_BLAST_DIAMETER],
    ['move', card.speed, ['/秒', '/s'], alternateStatInfo.missileSpeed],
    ['impact-accuracy', compact ? card.maxDeviation : `0–${card.maxDeviation}`],
    ['altitude', trajectory, '', alternateStatInfo.missileTrajectory],
    ['bow', ['地面', 'Ground'], '', alternateStatInfo.missileTargets],
  ];
}

function makeStats(card: CardDef, compact = true): HTMLDListElement {
  const stats = document.createElement('dl');
  const type = getCardType(card);
  const effect = isEffectCard(card);
  const unitSummary = compact && !effect;
  const specificFields = effect ? missileStats(card, compact) : compact ? unitCardSummary(card) : unitDetailStats(card);
  const costInfo: StatInfo = unitSummary ? { ...statInfo.bolt, label: ['花费', 'Cost'] } : statInfo.bolt;
  const fields: GuideStat[] = [['star', card.stars, [' 星', '★']], ['bolt', card.cost, '', costInfo], ...specificFields];
  if (!compact || effect) {
    const typeLabel: Translation = [cardTypeName(type, 'zh'), compact ? 'Support' : cardTypeName(type, 'en')];
    fields.unshift(['tag', typeLabel, '', alternateStatInfo.cardType]);
  }
  for (const [symbol, value, suffix = '', { label, meaning } = statInfo[symbol]] of fields) {
    const [chinese, english] = asTranslation(value);
    if ((!compact && !effect && symbol !== 'bolt' && chinese === '0' && english === '0')
      || (compact && chinese === '' && english === '')) continue;
    const [zhSuffix, enSuffix] = asTranslation(suffix);
    const field = document.createElement('div');
    if (compact) bindTranslation(field, 'title', `${label[0]} ${chinese}${zhSuffix}。${meaning[0]}`, `${label[1]} ${english}${enSuffix}. ${meaning[1]}`);
    const term = document.createElement('dt');
    term.innerHTML = icon(symbol);
    if (!compact) bindTranslation(term, 'title', ...meaning);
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
