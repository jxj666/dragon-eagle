import { BASE_PROGRESSION, getUnitDefs } from '../config';
import type { Team, UnitDef } from '../config';
import { MAX_UNIT_STARS } from '../data/EditorData';
import { CARD_TYPE_LABELS, getCardType, MISSILE_BLAST_DIAMETER, missileInterceptRates, isEffectCard } from '../data/EffectCards';
import type { CardDef, CardModel, CardType, EffectCardDef } from '../data/EffectCards';
import { aircraftPatrolRadius, detectionMultiplier, isAntiTankInfantry, isGroundAttackFighter, isPatrolAircraft, pieceFamily, targetsOnlyAir, targetsOnlyVehicles, targetsVehiclesAndHelicopters } from '../models/PieceDesign';
import { icon } from './Icons';
import { cardsInDisplayOrder, createCardName, getCardDisplayName, targetLegend } from './CardIdentity';
import { getWeaponDescription } from './UnitDescriptions';
import {
  bindTranslation, cardTypeName, localized, localizedOption, teamNames, translationAttrs, type Translation,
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
  movementSupply: { label: ['行动损耗', 'Movement drain'], meaning: ['每移动一格消耗的自持力。直升机和盘旋半径为 0 的定翼机每秒按移速乘以行动损耗扣除。', 'Endurance spent per unit traveled. Helicopters and fixed-wing aircraft with a patrol radius of zero spend their speed times their movement drain each second.'] },
  attackSupply: { label: ['攻击损耗', 'Attack drain'], meaning: ['每开火一次消耗的自持力。', 'Endurance spent on each shot fired.'] },
  patrol: { label: ['盘旋半径', 'Patrol radius'], meaning: ['从所选部署点到盘旋航线的距离，取游戏移速四舍五入后的整数。', 'Distance from the deployment point to the patrol path, equal to the in-game speed rounded to the nearest integer.'] },
  missileSpeed: { label: ['飞行速度', 'Flight speed'], meaning: ['导弹每秒飞行的距离。', 'Distance the missile travels per second.'] },
  missileTrajectory: { label: ['飞行轨迹', 'Trajectory'], meaning: ['导弹抵达落点前的飞行方式。', 'How the missile flies to its impact point.'] },
  missileTargets: { label: ['攻击目标', 'Targets'], meaning: ['爆炸会伤及范围内双方的地面单位和建筑。', 'The blast can hit ground units and buildings on both sides.'] },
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
              <li>${localized("卡名末尾的图标表示可攻击的目标。", "Icons at the end of the card name show which targets the card can attack.")} <span class="target-legend">${targetLegend()}</span></li>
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
            <h3>${localized("地面武器", "Ground Weapons")}</h3>
            <ul class="guide-quick-steps">
              <li>${localized("步枪和机枪射速快，单发伤害低，适合对付步兵和轻装目标。191 式步枪兵射程稍远，95 式步枪兵移动稍快。狙击枪射速较慢，优先攻击步兵。", "Rifles and machine guns fire quickly for low damage per shot and are best against infantry and light targets. QBZ-191 riflemen have slightly longer range, while Type 95 riflemen move slightly faster. Snipers fire more slowly and prioritize infantry.")}</li>
              <li>${localized("机炮兼顾射速和穿甲，适合压制步兵和轻装甲。坦克炮射速较慢、单发伤害较高，通常优先打击车辆。", "Autocannons balance fire rate and penetration against infantry and light armor. Tank guns fire more slowly, hit harder, and usually prioritize vehicles.")}</li>
              <li>${localized("反坦克导弹主要用于对付地面装甲，反坦克步兵会跳过敌方步兵。部分车载型号还能打击低空直升机。", "Anti-tank missiles are made for ground armor. Anti-tank infantry skip enemy infantry, while some vehicle-mounted systems can also engage low-flying helicopters.")}</li>
              <li>${localized("榴弹炮射程远、射速慢，适合远距离支援。自行火箭炮可快速连射，架设完成后能集中输出火力。M1129 自行迫击炮车到位后架设，调动前收起。M1128 机动火炮到位后转动炮塔直射，优先攻击车辆。", "Howitzers fire slowly at long range. Self-propelled rocket artillery delivers rapid bursts once set up. The M1129 mortar carrier sets up on arrival and packs up before moving. The M1128 uses its turret for direct fire on arrival and prioritizes vehicles.")}</li>
            </ul>
          </div>
          <div>
            <h3>${localized("航空武器与防空", "Air Weapons and Air Defense")}</h3>
            <ul class="guide-quick-steps">
              <li>${localized("直升机悬停交战，发射火箭弹，优先攻击可交战的敌方直升机。定翼机围绕落点盘旋，速度越快，盘旋范围通常越大。盘旋中心可选在地图边沿。", "Helicopters hover and fire rockets, prioritizing hostile helicopters they can engage. Fixed-wing aircraft orbit their destination. Faster aircraft generally fly wider orbits, which can extend beyond the map edge.")}</li>
              <li>${localized("航线交会时，后入场的飞机升高一格飞过，错开后回到原高度。多架飞机可逐格错层，射高判定使用卡牌飞行高度。", "When flight paths cross at the same height, the later arrival climbs one level and descends once clear. More aircraft can use successive levels. Attack eligibility uses the altitude on the card.")}</li>
              <li>${localized("制空战机以空对空导弹拦截飞机。对地攻击机飞行高度较低，用火箭打击地面单位和主基地。侦察机提供共享视野，长航时型号可以持续盘旋更久。", "Air-superiority fighters intercept aircraft with air-to-air missiles. Ground-attack aircraft fly lower and use rockets against ground units and HQs. Recon aircraft share vision. Long-endurance models stay on patrol longer.")}</li>
              <li>${localized("便携防空和自行高炮主要拦截低空目标。中程和远程防空射程更远，也能打击更高的飞机。防空装备开火前须架设，部分机动型号会在失去目标后收起。", "Man-portable air defense and anti-aircraft guns mainly engage low-flying targets. Medium- and long-range systems reach farther and can engage higher-flying aircraft. Air defenses set up before firing. Some mobile systems pack up when they lose their target.")}</li>
            </ul>
          </div>
          <div>
            <h3>${localized("导弹支援", "Missile Support")}</h3>
            <p>${localized("THAAD 和红旗-9 架设后会优先攻击射程及共享视野内的敌方导弹卡来弹。每车对每枚导弹可拦截一次。成功则取消地面爆炸，各弹种成功率见车辆详情。", "Deployed THAAD and HQ-9 units prioritize enemy missile cards within range and shared vision. Each launcher can attempt one intercept per incoming missile. Success prevents the ground blast. See the vehicle details for chances by missile class.")}</p>
            <p>${localized(
              "东风-11 和 MGM-140 采用高抛航线。巡航导弹贴近地面飞行，落点偏移较小；长剑-1000 属于超音速巡航导弹。部署预览的内圈是爆炸范围，外圈包含可能的落点偏移。",
              "The DF-11 and MGM-140 follow high arcs. Cruise missiles fly low with less deviation. The CJ-1000 is a supersonic cruise missile. The inner ring shows the blast area and the outer ring includes possible impact deviation.",
            )}</p>
            <p>${localized(
              "爆炸可伤及双方的地面单位、城镇和主基地。入场保护和城镇掩护仍然生效，空中单位免受爆炸伤害。",
              "Blasts can damage ground units, towns, and HQs on both sides. Spawn protection and town cover still apply. Aircraft are outside the blast layer.",
            )}</p>
          </div>
          <div>
            <h3>${localized("部署与交战", "Deployment and Combat")}</h3>
            <p>${localized("运-20 投送龙方 ZBD-03，C-17A 投送鹰方空降标枪步兵。运输机到点投伞并返航，1 秒后单位落地。投放前被击落会失去单位和本次费用；投放后，单位独立着陆。", "A Y-20 delivers the Dragon ZBD-03. A C-17A delivers one Eagle airborne Javelin soldier. The transport releases the parachute and returns home. The unit lands one second later. Losing the transport before release costs the unit and the card fee. After release, the unit lands independently.")}</p>
            <p>${localized(
              "选牌后指定落点，单位从己方主基地附近的边缘入场，短时间内受到保护。地面棋子绕开建筑和同高度单位，路径被挡时重新规划。已被占用的落点可改到附近空位。",
              "Select a card and choose a destination. Units enter near their HQ and have brief spawn protection. Ground units route around buildings and units at the same altitude, replanning when blocked. An occupied destination can shift to a nearby opening.",
            )}</p>
            <p>${localized(
              "棋子自动攻击共享视野中、处于射程和射高内的目标。隐身飞机通常要靠近才会暴露。行进途中遇袭时，能就地还击的棋子会取消原命令。电脑棋子还会靠近视野内可反击的射程外目标。",
              "Units automatically engage targets in shared vision within their range and altitude ceiling. Stealth aircraft are usually detected only at closer distances. Units moving under fire cancel their orders if they can return fire in place. AI units may close on visible attackers they can engage.",
            )}</p>
            <p>${localized(
              "每次命中按随机破甲结果与目标装甲比较。重装甲更耐受低破甲武器，未能穿透时只造成轻微伤害。狙击枪命中步兵时直接造成面板伤害。",
              "Each hit compares a randomized penetration result with the target’s armor. Heavy armor resists weapons with low penetration, and a failed penetration deals only light damage. Sniper hits against infantry deal the listed damage.",
            )}</p>
          </div>
          <div>
            <h3>${localized("积水、天气与自持力", "Puddles, Weather, and Endurance")}</h3>
            <p>${localized(
              "池塘大小、轮廓和水湾朝向随机，地图越大，水坑越多。晴天浅岸透出地色，水面有缓慢聚散的淡白水花。下雨时转为深蓝并出现闪烁白点。两栖坦克、两栖战车和飞机可以通过，普通地面单位须绕行。",
              "Ponds vary in size, outline, and the direction of their coves, and larger maps have more of them. In clear weather, small patches of pale foam drift and fade, and the ground shows through the shallows. Rain turns the water deep blue with flickering white specks. Amphibious tanks, amphibious fighting vehicles, and aircraft can cross them. Other ground units route around them.",
            )}</p>
            <p>${localized(
              "下雨时步兵减速明显，轮式车辆减速居中，履带车辆减速较少。飞机和导弹保持全速。",
              "Rain slows infantry the most, wheeled vehicles moderately, and tracked vehicles the least. Aircraft and missiles keep their speed.",
            )}</p>
            <p>${localized(
              "己方单位的血条和蓝色自持力条按初始生命上限定长，两条各按剩余比例填充。移动、滞空或射击会消耗自持力。自持力耗尽时单位自动撤回，成功撤离可返还部分行动点。",
              "Friendly units have equal-length health and endurance bars sized by starting maximum health. Each fill shows the remaining proportion. Traveling, staying airborne, or firing uses endurance. Units withdraw when it runs out and refund part of their cost if they escape.",
            )}</p>
          </div>
          <div>
            <h3>${localized("占领、升本与胜负", "Capture, Upgrades, and Victory")}</h3>
            <p>${localized(
              "已部署的地面单位可以占领城镇。敌方城镇先转为中立，再归占领方。敌军地面部队进入占领范围或发生有效交战会重置进度。经过的飞机和独立空战可以与占领同时进行。",
              "Deployed ground units capture towns. Enemy-held towns become neutral before changing hands. Enemy ground presence or relevant combat resets capture progress. Flyovers and separate air battles can take place while capture continues.",
            )}</p>
            <p>${localized("电脑部队就位 5 秒仍未开始占领时，会随机选择顺时针或逆时针绕城搜索，发现射程内可攻击的敌军就停下交战。", "If capture has not started after five seconds in position, an AI unit searches around the town. It is equally likely to go clockwise or counterclockwise and stops to engage a target it can attack within range.")}</p>
            <p>${localized(
              "己方城镇提供视野和掩护，并提高行动点恢复速度。大型市镇的行动点加成更高。升本解锁更高星级的卡牌，已解锁的卡牌可以反复部署。摧毁敌方主基地获胜，双方同时被摧毁时为平局。",
              "Friendly towns provide vision and cover and increase action point recovery. Large towns give a bigger bonus. Upgrading HQ unlocks higher-tier cards, and unlocked cards can be played repeatedly. Destroy the opposing HQ to win. If both HQs fall together, the match is a draw.",
            )}</p>
            <p>${localized(
              "简单电脑出牌较慢，优先占领附近城镇。中等电脑会争夺收益较高的据点并选克制牌。冷酷电脑调动较快，优先争夺大型市镇，也更早寻找进攻主基地的机会。",
              "Easy AI plays slowly and captures nearby towns. Normal AI contests valuable sites and picks counters. Hard AI moves faster, prioritizes large towns, and looks for earlier opportunities to attack HQ.",
            )}</p>
          </div>
          <div>
            <h3>${localized("操作", "Controls")}</h3>
            <p>${localized(
              "鼠标在战场边缘短暂停留可平移，越靠近边缘越快。中键拖动地图，右键拖动可快速平移。左键拖动框选，按住 Shift 拖动可旋转，滚轮缩放。触屏可拖动平移、捏合缩放，点「框选」后可拖框。",
              "Hold the pointer near the battlefield edge to pan. Panning gets faster closer to the edge. Middle-drag to grab the map, right-drag to pan faster, left-drag to box-select, hold Shift to rotate, and scroll to zoom. On touchscreens, drag to pan and pinch to zoom, or tap Box select to drag a selection.",
            )}</p>
            <p>${localized(
              "小地图旁可切换斜视或俯视，点小地图可移动镜头。箭头指向落点，圆圈标出射程或盘旋航线。鼠标悬停或触屏轻点可查看单位型号或地标名称，选中的单位也显示型号。横屏手牌在侧栏滚动，竖屏手牌可在底部横滑。",
              "Use the minimap controls to change the viewing angle or tap the minimap to move the camera. The arrow marks the destination, and the rings show attack range or patrol paths. Hover or tap to see a unit’s model or a landmark’s name. Selected units also show their model. Scroll the side hand in landscape or swipe the bottom hand in portrait.",
            )}</p>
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
        const entries = cardsInDisplayOrder(team)
          .map((card) => makeCardEntry(card, team, () => showCardDetails(card, team)));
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
  const embedded = (window as unknown as { __EMBEDDED_ASSETS__?: Record<string, string> }).__EMBEDDED_ASSETS__;
  portrait.src = embedded?.[`card-thumbnails/${model}.webp`] ?? `${import.meta.env.BASE_URL}card-thumbnails/${model}.webp`;
  return portrait;
}

function makeCardEntry(card: CardDef, team: Team, showDetails: () => void): CatalogEntry {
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
  const { designation, equipment, labels } = createCardName(card, team);
  title.append(designation, equipment);
  const header = document.createElement('header');
  header.append(portrait, title);

  const openDetails = document.createElement('button');
  openDetails.className = 'guide-card-hit';
  openDetails.type = 'button';
  bindTranslation(openDetails, 'aria-label', `查看${chineseName}详情。${labels[0]}`, `View ${englishName} details. ${labels[1]}`);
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
    ['move', (card.speed ?? 2.2).toFixed(1), '', { ...statInfo.move, label: ['移速', 'Move speed'] }],
    ['supply', card.supply],
  ];
}

function unitDetailStats(card: UnitDef): GuideStat[] {
  const fields: GuideStat[] = [
    ['battle', card.damage],
    ['shield', card.armor],
    ['pierce', card.armorPen],
    ['range', card.range],
    ['target-altitude', card.maxTargetAltitude],
    ['cadence', card.attackSpeed],
    ['eye', card.visionRange],
    ['move', (card.speed ?? 2.2).toFixed(1)],
    ['tag', unitClass(card.pieceType)],
    ['altitude', card.flightAltitude],
    ['center', unitClass(card.attackPriority)],
    ['timer', card.deploymentTime],
    ['supply', card.supply],
    ['move', card.moveSupply, '', alternateStatInfo.movementSupply],
    ['battle', card.attackSupply, '', alternateStatInfo.attackSupply],
    ['rain', card.rainResistance],
  ];
  if (card.flightAltitude > 0 && isPatrolAircraft(card.model)) {
    fields.unshift(['range', aircraftPatrolRadius(card), '', alternateStatInfo.patrol]);
  }
  const rates = missileInterceptRates(card.model);
  if (rates) {
    const meaning: Translation = ['每车对每枚来弹的一次拦截成功率，0.6 表示 60%。', 'Chance of success per launcher per incoming missile. A value of 0.6 means 60%.'];
    for (const [key, label] of [
      ['cruise', ['拦截巡航', 'Cruise intercept']],
      ['supersonicCruise', ['拦截超音速', 'Supersonic intercept']],
      ['ballistic', ['拦截弹道', 'Ballistic intercept']],
    ] as const) fields.push(['shield', rates[key], '', { label, meaning }]);
  }
  const detection = detectionMultiplier(card.model);
  if (detection < 1) fields.unshift(['stealth', detection]);
  if (card.damage === 0) fields.unshift(['bow', ['无攻击', 'Unarmed']]);
  else if (targetsOnlyVehicles(card.model)) fields.unshift(['bow', ['仅车辆', 'Vehicles only']]);
  else if (targetsVehiclesAndHelicopters(card.model)) fields.unshift(['bow', ['车辆和直升机', 'Vehicles and helicopters']]);
  else if (isGroundAttackFighter(card.model)) fields.unshift(['bow', ['仅对地', 'Ground only']]);
  else if (rates) fields.unshift(['bow', ['飞机和导弹卡来弹', 'Aircraft and missile cards']]);
  else if (targetsOnlyAir(card)) fields.unshift(['bow', ['仅对空', 'Air only']]);
  else if (isAntiTankInfantry(card.model)) fields.unshift(['bow', ['步兵除外', 'Excludes infantry']]);
  return [['heart', card.hp], ...fields];
}

function missileStats(card: EffectCardDef, compact: boolean): GuideStat[] {
  const highArc = card.missileClass === 'ballistic';
  const trajectory: Translation = highArc
    ? ['高抛', compact ? 'High' : 'High arc']
    : ['低空', compact ? 'Low' : 'Low flight'];
  return [
    ['fixed-damage', card.damage],
    ['blast-diameter', MISSILE_BLAST_DIAMETER],
    ['move', card.speed.toFixed(1), '', alternateStatInfo.missileSpeed],
    ['impact-accuracy', compact ? card.maxDeviation : `0–${card.maxDeviation}`],
    ['altitude', trajectory, '', alternateStatInfo.missileTrajectory],
    ['bow', ['地面', 'Ground'], '', alternateStatInfo.missileTargets],
  ];
}

function makeStats(card: CardDef, compact = true): HTMLDListElement {
  const stats = document.createElement('dl');
  const effect = isEffectCard(card);
  const unitSummary = compact && !effect;
  const specificFields = effect ? missileStats(card, compact) : compact ? unitCardSummary(card) : unitDetailStats(card);
  const costInfo: StatInfo = unitSummary ? { ...statInfo.bolt, label: ['花费', 'Cost'] } : statInfo.bolt;
  const fields: GuideStat[] = [['star', card.stars, [' 星', '★']], ['bolt', card.cost, '', costInfo], ...specificFields];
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
    const { designation, equipment } = createCardName(card, team);
    title.replaceChildren(designation, equipment);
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
