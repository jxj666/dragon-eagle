/*! 作者 靳小健 228322991@qq.com */
// ============ 龙与鹰 · 入口 ============

import './style.css';
import './ui/TacticalMenu.css';
import { Game } from './core/Game';
import { initPlatform } from './platform/CrazyGames';

initPlatform();

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
if (!canvas) throw new Error('找不到 game-canvas 元素');

new Game(canvas);
