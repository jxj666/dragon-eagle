# 龙与鹰开发备忘

## 核心设计

- 纯前端的连续战场兵棋。玩家选择龙或鹰、地图和对手难度。玩家与 AI 共用单位、卡牌和交战规则，规则细节见[玩法](gameplay.md)、[移动](movement.md)和[攻击](combat.md)。
- XZ 是地面平面，Y 是离地高度。水平射程、共享视野和城镇占领按 XZ 距离计算，射高另行限制可攻击的目标。防空单位接敌时架设，收起后可继续行进。直升机可越过地面建筑，城镇占领由地面单位完成。
- 单位牌沿所选落点的 X 坐标从己方边缘入场。普通单位抵达后自主行动，途中被可交战的敌军命中可提前解锁。普通地面单位受超出自身射高的直升机攻击时继续原行动，伤害仍按既有规则结算。导弹效果牌在落地事件中一次性结算爆炸，双方地面单位和据点都可能受损。
- 行动点受地图上限和己方城镇加成影响。升级基地先解锁星级。当前星级和低星档都有牌时，当前星级占 50%，可用低星档均分其余 50%。同档内等概率抽牌。城镇经中立阶段切换归属，主基地归零决定胜负，同时归零计平局。

## 对局和地图约定

- 开局默认小型地图、简单敌人、1 星起步。双方使用相同的升本费用 5、10、15、20。星级决定解锁时机，卡牌费用单独设置。普通步兵卡默认 2 费部署 3 人，平衡时同时核对单兵属性和整张卡的总生命与输出。
- 每个半场按城镇数等分，一区一镇，中心离边缘留出余量且任意两镇至少相距 10。城镇开局中立，视野半径统一为 10，仅己方城镇提供视野。小、中、大地图每方分别有 1、2、3 座大型市镇，普通城镇和大型市镇分别增加 10% 和 30% 的基础行动点回复速度。
- 地面单位点到城镇或主基地时，[部署预览、玩家出牌和 AI](../src/systems/BattleSystem.ts)共用 `planDeployment`。落点移到据点外侧，点在中心时优先选己方入场侧。单位抵达据点附近后遇阻时可就近结束部署。城镇争夺只接纳完成部署的地面单位。
- 将每个敌方视野源的视野半径乘以目标的隐身系数，所得半径用于发现和锁定目标。地面迷雾按完整视野范围揭开。调整空中单位时一并核对目标类型、射高、盘旋范围与侦察行为。

## 界面和模型约定

- 主菜单、玩法字典、对局与结算通过单一 HTML 入口内的状态和事件切换，URL 和浏览器历史保持原样。退出对局先确认。编辑和测试按钮默认隐藏。
- [语言切换](../src/ui/Language.ts)位于声音按钮旁。首次访问按浏览器语言选择，之后保留玩家选择。新增文案同步维护两种语言，覆盖可见文本、工具提示和无障碍名称，检查窄屏英文布局。浏览器标题随语言更新。
- 普通、驻留、效果卡统一描边颜色，分别用实线、虚线、双线。卡牌名同时表达型号和类型。字典保留简略和详细两种玩法介绍，游戏参数中费用紧跟星级，装备简介聚焦历史和用途。
- 桌面和触屏共用 30°、45°、60°、75°、90° 五档俯视角，默认 60°，通过中央按钮组的眼睛与数字切换。棋盘与小地图边界弱化，小地图的视口虚线使用 60% 不透明度，城镇和基地标记保持清晰。单位和地标名称在鼠标悬停或触屏无选牌时轻触显示。
- 血条细且无描边，血条和底座整体使用 60% 不透明度。单位以当前生命值作为像素宽度，主基地以当前生命值除以 10。基地等级只以数字写在大帐篷上，升本按钮显示费用。
- 地标在各自阵营的样式池内不重复抽取，落在旗杆旁，采用最多五层的简化模型，底部直接落地。地标面向玩家入场侧，转动镜头时保持朝向。旗帜使用半尺寸的不透明模型，花坛在方形与圆形间随机，边缘融入地面。其余格位各分四小块，绿地与 1、2、3 层楼房各占 25%。同一格的楼房共用土黄、灰、红砖三种随机色调之一。

## 代码入口

| 领域 | 从这里查起 |
| --- | --- |
| 应用和输入 | [main.ts](../src/main.ts) 启动页面。[Game.ts](../src/core/Game.ts) 编排摄像机、手牌、对局生命周期和帧循环。[OrbitCamera.ts](../src/core/OrbitCamera.ts) 处理桌面、触屏和地面拾取。 |
| 对局状态 | [BattleSystem.ts](../src/systems/BattleSystem.ts) 管理部署、视野、选敌、城镇占领与结算。[Unit.ts](../src/entities/Unit.ts)、[Arena.ts](../src/core/Arena.ts) 和 [Tower.ts](../src/entities/Tower.ts) 分别维护单位行为、连续空间和据点状态。 |
| 卡组和数值 | [config.ts](../src/config.ts) 管理地图和全局规则。[default-pieces.json](../src/data/default-pieces.json) 是单位默认数值，[EditorData.ts](../src/data/EditorData.ts) 负责规范化、旧表迁移和浏览器存储，[EffectCards.ts](../src/data/EffectCards.ts) 定义固定效果牌。 |
| 经济和 AI | [EconomySystem.ts](../src/systems/EconomySystem.ts) 管理行动点、基地等级和测试模式。[Deck.ts](../src/core/Deck.ts) 提供双方共用的抽牌逻辑，[AISystem.ts](../src/systems/AISystem.ts) 决定对手出牌。 |
| 模型和特效 | [PieceDesign.ts](../src/models/PieceDesign.ts) 解析兵种名称、模型类别和武器类型。[UnitModels.ts](../src/models/UnitModels.ts) 与 [MissileModel.ts](../src/models/MissileModel.ts) 提供战场、卡面和字典共用的模型。[Projectile.ts](../src/entities/Projectile.ts) 与 [MissileStrike.ts](../src/entities/MissileStrike.ts) 提供弹道和落地事件。 |
| 城镇和地标 | [BattleSystem.ts](../src/systems/BattleSystem.ts) 生成据点与分区。[TownModel.ts](../src/models/TownModel.ts) 布置旗杆、花坛与楼房，[TownLandmarks.ts](../src/models/TownLandmarks.ts) 管理阵营地标池及名称。 |
| 画面与交互 | [FogLayer.ts](../src/entities/FogLayer.ts) 绘制基于共享视野的迷雾。[HUD.ts](../src/ui/HUD.ts) 更新手牌、血条与[小地图](../src/ui/Minimap.ts)。外观从[主菜单](../src/ui/TacticalMenu.css)、[战斗 HUD](../src/ui/TacticalHUD.css)、[玩法字典](../src/ui/GameGuide.ts)和[编辑器](../src/ui/EditorPage.ts)继续查。 |
| 音频 | [GameAudio.ts](../src/audio/GameAudio.ts) 根据对局事件、玩家交互和静音状态播放音频。[SoundEffects.ts](../src/audio/SoundEffects.ts) 合成音效，[BackgroundMarch.ts](../src/audio/BackgroundMarch.ts) 提供两方原创循环配乐。 |

## 改动时的核对点

- 调平衡先改默认表。已有浏览器存档通过版本化迁移获取新增列和默认调整，自定义数值应继续保留。涉及属性名、阵营、星级或费用时，同时核对编辑器、手牌、玩法字典和 AI 的读取方式。
- 改寻路或交战时分别检查同高度碰撞、越过地面建筑、部署途中受击、可攻击高度、近距离争夺及城镇转中立。改弹道时检查枪口朝向、结算时机、入场保护、导弹友伤与同时摧毁基地。
- 调画面性能时先关注画布像素比、阴影刷新和雾纹理上传，保留逻辑视野的更新。[步兵动画](../src/models/InfantryMotion.ts)按实际移动距离推进。更换模型后核对瞄准、起落位置、血条投影和卡片预览，保留枪口、旋翼和步兵关节等动画所需节点。UI 在桌面和手机横竖屏检查落点提示、小地图、手牌横滑和暂停恢复。
- 增加城镇或地表细节时复用模型几何体和材质，楼房、树木沿用实例化绘制。性能比较记录画布尺寸、像素比、地图大小、单位数量、绘制调用次数和帧耗时，优先覆盖大图多单位与窄屏场景。
- 本地构建前运行 `pnpm typecheck` 或直接运行 `pnpm build`。开一局抽查双方出牌、视野、行动点、结束和重开，再预览生产构建。检查测试模式时，可临时移除 `#btn-test-mode` 的 `hidden` 类。

## 构建与发布

- 本地源码开发使用 `pnpm install` 和 `pnpm dev`。开发服务默认地址为 `http://localhost:5173/dragon-eagle/`。正式构建使用 `pnpm build`，默认产出 `dist/`，资源基路径由 [Vite 配置](../vite.config.ts)指定为 `/dragon-eagle/`。
- 标签页图标在 [index.html](../index.html) 用 `/favicon.svg?v=…` 引用 [公共资源](../public/favicon.svg)，由 Vite 补上项目基路径。[界面图标](../src/ui/Icons.ts)使用 `import.meta.env.BASE_URL` 拼接 [SVG 图标集](../public/icons.svg)。替换图标时更新缓存版本，检查开发和生产页面请求的地址各包含一层 `/dragon-eagle/`。
- [GitHub Pages 工作流](../.github/workflows/deploy.yml)使用 Node 22 和 pnpm 10.26.2。推送 `main` 或手动触发后，工作流从源码构建并发布 `dist/`。
- [static/](../static/)保存便于归档或独立托管的快照。需要更新快照时用 `pnpm build --base ./ --outDir static` 构建，以 HTTP 服务预览后提交快照文件。
