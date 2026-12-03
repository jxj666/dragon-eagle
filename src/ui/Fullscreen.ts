import { icon } from './Icons';
import { bindTranslation, localized, type Translation } from './Language';

export function mountFullscreenButton(
  app: HTMLElement,
  button: HTMLButtonElement,
  notify: (chinese: string, english: string) => void,
): void {
  const doc = app.ownerDocument;
  const isFullscreen = () => doc.fullscreenElement === app;
  let switching = false;

  const syncButton = () => {
    const active = isFullscreen();
    const label: Translation = active ? ['退出全屏', 'Exit fullscreen'] : ['全屏', 'Fullscreen'];
    button.innerHTML = `${icon(active ? 'fullscreen-exit' : 'fullscreen')} ${localized(...label)}`;
    bindTranslation(button, 'title', ...label);
  };

  doc.addEventListener('fullscreenchange', syncButton);
  button.addEventListener('click', async () => {
    if (switching) return;
    const exiting = isFullscreen();
    if (!exiting && (!doc.fullscreenEnabled || !app.requestFullscreen)) {
      notify('当前浏览器不支持游戏全屏', 'Fullscreen is unavailable in this browser');
      return;
    }

    switching = true;
    try {
      if (exiting) {
        await doc.exitFullscreen();
      } else {
        await app.requestFullscreen({ navigationUI: 'hide' });
      }
    } catch {
      if (exiting) notify('暂时无法退出全屏', 'Could not exit fullscreen');
      else notify('暂时无法进入全屏', 'Could not enter fullscreen');
    } finally {
      switching = false;
      syncButton();
    }
  });
  syncButton();
}
