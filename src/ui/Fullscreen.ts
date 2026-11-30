import { icon } from './Icons';

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: 'landscape') => Promise<void>;
};

export function mountFullscreenButton(
  app: HTMLElement,
  button: HTMLButtonElement,
  notify: (message: string) => void,
): void {
  const doc = app.ownerDocument;
  const view = doc.defaultView!;
  const touch = view.matchMedia('(any-pointer: coarse)');
  const portrait = view.matchMedia('(orientation: portrait)');
  const orientation = view.screen.orientation as LockableOrientation | undefined;
  const isFullscreen = () => doc.fullscreenElement === app;
  let switching = false;
  let lockedLandscape = false;

  const syncButton = () => {
    const active = isFullscreen();
    const label = active ? '退出全屏' : '全屏';
    button.innerHTML = `${icon(active ? 'fullscreen-exit' : 'fullscreen')} <span>${label}</span>`;
    button.title = label;
    if (!active && lockedLandscape) {
      lockedLandscape = false;
      orientation?.unlock?.();
    }
  };

  const lockLandscape = async () => {
    try {
      if (orientation?.lock) {
        await orientation.lock('landscape');
        if (isFullscreen()) lockedLandscape = true;
        else orientation.unlock?.();
        return;
      }
    } catch {
      // 浏览器可以允许全屏同时拒绝锁定屏幕方向。
    }
    if (isFullscreen() && portrait.matches) notify('请旋转设备横屏游玩');
  };

  doc.addEventListener('fullscreenchange', syncButton);
  button.addEventListener('click', async (event) => {
    if (switching) return;
    const exiting = isFullscreen();
    const mobile = touch.matches || ('pointerType' in event && event.pointerType === 'touch');
    if (!exiting && (!doc.fullscreenEnabled || !app.requestFullscreen)) {
      notify(mobile ? '当前浏览器不支持游戏全屏，可手动横屏游玩' : '当前浏览器不支持游戏全屏');
      return;
    }

    switching = true;
    try {
      if (exiting) {
        await doc.exitFullscreen();
      } else {
        await app.requestFullscreen({ navigationUI: 'hide' });
        if (isFullscreen() && mobile) void lockLandscape();
      }
    } catch {
      if (exiting) notify('暂时无法退出全屏');
      else notify(mobile && portrait.matches ? '暂时无法进入全屏，可手动横屏游玩' : '暂时无法进入全屏');
    } finally {
      switching = false;
      syncButton();
    }
  });
  syncButton();
}
