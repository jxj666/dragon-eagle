// ============ 龙与鹰 · 入口 ============

import './style.css';
import './ui/TacticalMenu.css';
import { Game } from './core/Game';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
if (!canvas) throw new Error('找不到 game-canvas 元素');

new Game(canvas);
