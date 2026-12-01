import { icon } from './Icons';
import { bindTranslation, localized, type Translation } from './Language';

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: 'landscape') => Promise<void>;
};

export function mountFullscreenButton(
  app: HTMLElement,
  button: HTMLButtonElement,
  notify: (chinese: string, english: string) => void,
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
    const label: Translation = active ? ['退出全屏', 'Exit fullscreen'] : ['全屏', 'Fullscreen'];
    button.innerHTML = `${icon(active ? 'fullscreen-exit' : 'fullscreen')} ${localized(...label)}`;
    bindTranslation(button, 'title', ...label);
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
    if (isFullscreen() && portrait.matches) notify('请旋转设备横屏游玩', 'Rotate your device to play in landscape');
  };

  doc.addEventListener('fullscreenchange', syncButton);
  button.addEventListener('click', async (event) => {
    if (switching) return;
    const exiting = isFullscreen();
    const mobile = touch.matches || ('pointerType' in event && event.pointerType === 'touch');
    if (!exiting && (!doc.fullscreenEnabled || !app.requestFullscreen)) {
      if (mobile) notify('当前浏览器不支持游戏全屏，可手动横屏游玩', 'Fullscreen is unavailable in this browser. Rotate your device to play in landscape.');
      else notify('当前浏览器不支持游戏全屏', 'Fullscreen is unavailable in this browser');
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
      if (exiting) notify('暂时无法退出全屏', 'Could not exit fullscreen');
      else if (mobile && portrait.matches) notify('暂时无法进入全屏，可手动横屏游玩', 'Could not enter fullscreen. Rotate your device to play in landscape.');
      else notify('暂时无法进入全屏', 'Could not enter fullscreen');
    } finally {
      switching = false;
      syncButton();
    }
  });
  syncButton();
}
