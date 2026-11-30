type IconName =
  | 'dragon' | 'eagle' | 'battle' | 'refresh' | 'pause' | 'play' | 'settings'
  | 'close' | 'download' | 'plus' | 'home' | 'trophy' | 'defeat' | 'book' | 'fullscreen' | 'fullscreen-exit'
  | 'shield' | 'flag' | 'center' | 'town' | 'bow'
  | 'heart' | 'pierce' | 'range' | 'cadence' | 'eye' | 'move' | 'bolt' | 'tag' | 'timer' | 'audio-on' | 'audio-off'
  | 'altitude' | 'target-altitude' | 'star';

const sprite = `${import.meta.env.BASE_URL}icons.svg`;

export function icon(name: IconName): string {
  return `<svg class="ui-icon ui-icon--${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="${sprite}#${name}"></use></svg>`;
}
