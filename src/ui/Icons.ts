import { TEAM_EMBLEM_PATH, TEAM_EMBLEM_SIZE } from '../models/TeamEmblem';

type IconName =
  | 'target-missile' | 'target-ground' | 'target-air' | 'target-vehicle' | 'target-personnel' | 'target-helicopter' | 'target-none'
  | 'dragon' | 'eagle' | 'battle' | 'refresh' | 'pause' | 'play' | 'settings'
  | 'close' | 'download' | 'plus' | 'home' | 'trophy' | 'defeat' | 'book' | 'fullscreen' | 'fullscreen-exit'
  | 'shield' | 'flag' | 'center' | 'town' | 'bow' | 'box-select' | 'supply' | 'rain'
  | 'heart' | 'pierce' | 'range' | 'cadence' | 'eye' | 'move' | 'bolt' | 'tag' | 'timer' | 'audio-on' | 'audio-off'
  | 'altitude' | 'target-altitude' | 'star' | 'stealth' | 'fixed-damage' | 'blast-diameter' | 'impact-accuracy';

const sprite = `${import.meta.env.BASE_URL}icons.svg?v=targets2`;

export function icon(name: IconName): string {
  const team = name === 'dragon' ? 'ally' : name === 'eagle' ? 'enemy' : null;
  const size = team ? TEAM_EMBLEM_SIZE : 24;
  const artwork = team
    ? `<path d="${TEAM_EMBLEM_PATH[team]}" fill="currentColor" fill-rule="evenodd" stroke="none"/>`
    : `<use href="${sprite}#${name}"></use>`;
  return `<svg class="ui-icon ui-icon--${name}" viewBox="0 0 ${size} ${size}" aria-hidden="true" focusable="false">${artwork}</svg>`;
}
