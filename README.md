# 龙与鹰 · Long & Eagle

[English](#english)

《龙与鹰》是一款在浏览器中运行的 3D 即时兵棋策略游戏。选择龙方或鹰方与电脑对战，消耗行动点出牌，争夺提供视野和行动点加成的中立城镇，率先摧毁对方主基地即可获胜。

- **对局设置**：支持小型、中型和大型地图，三档电脑难度，以及 1–5 星起步。
- **卡牌部署**：从已解锁的星级直接选牌，行动点可持续累积。实线普通卡部署地面棋子和直升机，双线支援卡部署定翼机或发射导弹。点选或框选己方棋子可重新部署。
- **自持力与天气**：直升机在落点悬停，滞空持续消耗自持力。其他单位按移动距离消耗，开火另计。自持力耗尽后撤回己方基地边缘可返还半数行动点。随机降雨更换地表色彩，并按兵种降低地面移速。
- **战机**：歼-10 和 F-16 各有对空和对地两种支援卡。鹰方 A-10 是三星对地攻击机。对地攻击机飞行高度更低，专门打击地面单位和主基地。
- **阵营地标**：双方各有八种地标。地标建筑最多五层，保留代表性的外观。每种地标在一局中最多出现一次，随机放在所在城镇的旗杆旁。鼠标悬停或未选牌时轻点地标可查看名称。
  - 龙方：天安门、布达拉宫、天坛、东方明珠、101 大厦、大雁塔、中银大厦、凤凰国际。
  - 鹰方：帝国大厦、自由女神像、国会大厦、白宫、五角大楼、华盛顿纪念碑、林肯纪念堂、超人雕像。
- **镜头操作**：横屏控件在右栏。手机竖屏把选兵区放在战场下方，其他控件放在上方。鼠标在战场边缘区内停留 66 毫秒后开始平移，边缘区以视图宽度的 10% 计算，越贴边越快，离开边缘区即停止。中键拖动地图，右键朝目标方向拖动可快速平移，滚轮缩放。左键拖动可框选。手机支持单指平移和双指缩放，点升本旁的「框选」后可单指拖框。两端均可点小地图定位镜头。
- **界面语言**：首次打开时识别浏览器的首选语言。点击扬声器旁的「中」或「EN」切换，浏览器会记住手动选择。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 语言 | TypeScript 5.x（严格模式） |
| 引擎 | Three.js 0.170（WebGL，PCF 软阴影） |
| 构建 | Vite 6 |
| 包管理 | pnpm（hoisted 布局） |
| 资源 | 3D 模型和音效由代码生成，首页背景和图标随项目分发 |

## 快速开始

```bash
pnpm install
pnpm dev        # 开发服务器 http://localhost:5173/dragon-eagle/
pnpm build      # 生产构建（输出 dist/）
pnpm preview    # 预览生产构建
pnpm typecheck  # 仅类型检查
```

## 静态快照

`static/` 保存单独更新的离线分发快照。将目录内容放到静态 HTTP 服务的根目录或子目录，即可通过 `index.html` 启动游戏。需要收录最新源码时，在项目根目录运行 `pnpm build --base ./ --outDir static`。

## GitHub Pages 发布

在仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。推送到 `main` 后，工作流构建并发布 `dist/` 到项目页。也可以在 Actions 的「Deploy to GitHub Pages」中手动运行。

## 游戏规则

首页的「玩法字典」提供简略和详细两种介绍，可查看卡牌参数、装备简介和 3D 模型。完整规则见[规则目录](rules/README.md)，其中包含[玩法](rules/gameplay.md)、[移动](rules/movement.md)和[攻击](rules/combat.md)。

继续开发时可查阅[开发核心思路](rules/development.md)，其中记录了系统职责、关键行为和回归检查项。

## 棋子参数数据库

在首页打开「玩法字典」，选择「卡牌」即可查看棋子属性。棋子参数编辑器支持以下操作。

- 「阵营」行区分龙方与鹰方，两方兵种可在同一张表编辑
- **列 = 兵种棋子**（点击列标题旁的加号按钮增加兵种）
- **行 = 棋子属性**（点击表格底部的加号按钮增加属性）
- 行名、列名、数值均可直接编辑，自动保存到 localStorage
- 「导出 JSON」下载全部参数
- 支持生命、攻击、装甲、射程、攻速、费用、破甲、视野、移动速度和部署时间等属性
- 「类型」标记棋子的类别。「优先攻击」指定射程内优先攻击的类别，留空时就近攻击

## 项目结构

```
dragon-eagle/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── rules/                       # 玩法、移动与攻击规则
└── src/
    ├── main.ts
    ├── style.css
    ├── config.ts                 # 全局配置 + 兵种数据派生
    ├── data/
    │   ├── PieceDatabase.ts      # 通用棋子参数数据库
    │   └── EditorData.ts         # 龙鹰共用参数表、属性解析、导出
    ├── core/
    │   ├── Game.ts               # 主类：渲染、系统编排、主循环
    │   ├── EventBus.ts           # 事件总线
    │   ├── Arena.ts              # 连续坐标、边界与碰撞
    │   └── OrbitCamera.ts        # 轨道相机
    ├── entities/
    │   ├── Unit.ts               # 单位（连续移动/破甲伤害/攻速）
    │   ├── Tower.ts              # 主基地、城镇及占领状态
    │   ├── Projectile.ts         # 弹道
    │   └── FogLayer.ts           # 战场迷雾渲染
    ├── models/                  # 程序化棋子、城镇、旗帜与场景模型
    ├── systems/
    │   ├── BattleSystem.ts       # 战斗/视野迷雾/占领/胜负
    │   ├── EconomySystem.ts      # 行动点
    │   └── AISystem.ts           # 敌方 AI
    ├── ui/
    │   ├── HUD.ts                # 星级选牌、行动点、血条、暂停与退出
    │   └── EditorPage.ts         # 棋子参数编辑页
    └── utils/math.ts
```

## 常见问题

**Q: pnpm install 报 ERR_PNPM_IGNORED_BUILDS？**
A: pnpm 10+ 默认阻止依赖执行构建脚本（安全策略）。esbuild 的 postinstall 仅为自检，其二进制来自平台包，忽略脚本不影响使用。

**Q: 数据保存在哪？**
A: 编辑器的棋子参数保存在浏览器 localStorage，刷新后继续使用。存储键和旧表迁移逻辑见 [EditorData.ts](src/data/EditorData.ts)。

## English

**Long & Eagle** is a browser-based 3D real-time strategy game. Play as Dragon or Eagle against the computer, choose cards from unlocked star tiers, and deploy them with action points that accumulate without a cap. Send ground units to capture towns for vision and faster AP recovery. Destroy the enemy HQ to win.

- Choose from three map sizes and three AI difficulty levels. Both sides start with the selected star tier, from 1 to 5.
- Ground units hold position or set up after arriving. Helicopters hover in place and spend endurance while airborne. Fixed-wing aircraft patrol around their destination. Effect cards trigger an effect near the chosen point.
- The J-10 and F-16 have separate air-to-air and ground-attack cards. The Eagle faction also has the 3-star A-10. Ground-attack aircraft patrol at a lower altitude and target ground units and HQs.
- Open the in-game **Game Guide** for quick rules, detailed rules, card stats, equipment histories and rotatable 3D models.
- The game follows your browser's preferred supported language on the first visit. Use **中** or **EN** next to the speaker button to switch languages. The browser remembers your choice.
- Controls go on the right in landscape. In portrait on phones, the cards and star selector go below the battlefield and the other controls go above it. On desktop, hold the pointer in the battlefield edge zone for 66 ms to pan. The zone extends inward by 10% of the battlefield view width. Panning speeds up closer to the edge and stops when you leave that area. Middle-drag to grab the map, right-drag in the direction you want to pan faster, and use the wheel to zoom. Left-drag to box-select. On touchscreens, drag to pan, pinch to zoom, or tap Box select before dragging to select units.

### Run locally

The game uses TypeScript, Three.js, Vite and pnpm.

```bash
pnpm install
pnpm dev        # Open http://localhost:5173/dragon-eagle/
pnpm build      # Build into dist/
pnpm preview    # Preview the production build
pnpm typecheck  # Run the TypeScript checker
```

For a static build that can be served from any directory, run `pnpm build --base ./ --outDir static` and serve `static/` over HTTP. GitHub Pages deployments use the repository's GitHub Actions workflow.

