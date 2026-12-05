# 龙与鹰开发约定

- 从[开发备忘](rules/development.md)查找模块入口和回归检查项，再按改动范围查阅[玩法](rules/gameplay.md)、[移动](rules/movement.md)或[攻击](rules/combat.md)。玩法变化时同步更新对应规则和中英文界面。
- 主菜单、玩法字典和对局在 `index.html` 内通过界面状态和事件切换，URL 与浏览器历史保持原样。编辑和测试入口默认隐藏。
- 卡牌数值改动以默认表为入口。新增卡牌或调整默认值时，检查旧存档迁移、自定义数值和双方共用的读表逻辑。
- 新增或重做步兵、车辆和直升机模型时，按[单位迷彩规则](rules/development.md#单位迷彩)标记涂装面并同步卡牌缩略图。
- 构建使用 `pnpm build`，发布产物为 `dist/`。`static/` 是按需单独更新的离线快照。改动交互时在桌面和手机布局验证涉及的入口。
- 版本号在 `package.json`：每次变动升孙版本（patch），每次推送远程升子版本（minor），详见[开发备忘](rules/development.md#构建与发布)。语言优先级为 localStorage 记录 > 浏览器环境语言 > 默认英文。
