# 龙与鹰 · Long & Eagle

3D风格的兵棋策略游戏，纯前端技术实现。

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

点击手牌图案，在连续战场上指定落点。棋子从己方边缘对齐落点入场，抵达后自主推进。摧毁对方主基地即可获胜。详细规则见[规则目录](rules/README.md)，其中包含[玩法](rules/gameplay.md)、[移动](rules/movement.md)和[攻击](rules/combat.md)。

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
    │   ├── HUD.ts                # 手牌、行动点、血条、暂停与退出
    │   └── EditorPage.ts         # 棋子参数编辑页
    └── utils/math.ts
```

## 常见问题

**Q: pnpm install 报 ERR_PNPM_IGNORED_BUILDS？**
A: pnpm 10+ 默认阻止依赖执行构建脚本（安全策略）。esbuild 的 postinstall 仅为自检，其二进制来自平台包，忽略脚本不影响使用。

**Q: 数据保存在哪？**
A: 编辑器的棋子参数保存在浏览器 localStorage，刷新后继续使用。存储键和旧表迁移逻辑见 [EditorData.ts](src/data/EditorData.ts)。

