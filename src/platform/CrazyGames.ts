interface AdCallbacks {
  adStarted?: () => void;
  adFinished?: () => void;
  adError?: (error: unknown) => void;
}

interface CrazyGamesSDK {
  init(): Promise<void>;
  game: { gameplayStart(): void; gameplayStop(): void };
  ad: { requestAd(type: 'midgame', callbacks: AdCallbacks): void };
}

declare global {
  interface Window {
    CrazyGames?: { SDK: CrazyGamesSDK };
  }
}

let pending: Promise<CrazyGamesSDK | null> | undefined;
// SDK 会丢弃 1 秒内的同类上报，这里去重并按序补足间隔，保证状态切换最终送达。
let playing = false;
let queue: Promise<void> = Promise.resolve();
const lastAt = { start: 0, stop: 0 };

function enqueue(kind: 'start' | 'stop', run: (sdk: CrazyGamesSDK) => void): void {
  queue = queue.then(async () => {
    const sdk = await load();
    if (!sdk) return;
    const delay = lastAt[kind] + 1000 - Date.now();
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    lastAt[kind] = Date.now();
    run(sdk);
  });
}

// 离线单文件包加载不到 CDN 脚本时降级为无操作，不影响本地运行。
function load(): Promise<CrazyGamesSDK | null> {
  pending ??= new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
    script.onload = () => {
      const sdk = window.CrazyGames?.SDK;
      if (!sdk) {
        resolve(null);
        return;
      }
      sdk.init().then(() => resolve(sdk), () => resolve(null));
    };
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
  return pending;
}

export function initPlatform(): void {
  void load();
}

export function gameplayStart(): void {
  if (playing) return;
  playing = true;
  enqueue('start', (sdk) => sdk.game.gameplayStart());
}

export function gameplayStop(): void {
  if (!playing) return;
  playing = false;
  enqueue('stop', (sdk) => sdk.game.gameplayStop());
}

export function requestMidgameAd(adStarted: () => void, adDone: () => void): void {
  void load().then((sdk) => {
    if (!sdk) {
      adDone();
      return;
    }
    try {
      sdk.ad.requestAd('midgame', { adStarted, adFinished: adDone, adError: adDone });
    } catch {
      adDone();
    }
  });
}