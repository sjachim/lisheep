import { BotDifficulty, Side } from '../engine/wolfSheepEngine';

export type BoardThemeId = 'brown' | 'green' | 'blue' | 'slate';

export interface BoardTheme {
  id: BoardThemeId;
  name: string;
  light: string;
  dark: string;
  lastLight: string;
  lastDark: string;
  selected: string;
  coordOnLight: string;
  coordOnDark: string;
}

export const BOARD_THEMES: Record<BoardThemeId, BoardTheme> = {
  brown: {
    id: 'brown',
    name: 'Brązowa (Klasyczna)',
    light: '#f0d9b5',
    dark: '#b58863',
    lastLight: '#cdd26a',
    lastDark: '#aaa23a',
    selected: '#829769',
    coordOnLight: '#b58863',
    coordOnDark: '#f0d9b5',
  },
  green: {
    id: 'green',
    name: 'Turniejowa Zielona',
    light: '#ffffdd',
    dark: '#86a666',
    lastLight: '#e7e880',
    lastDark: '#a5b548',
    selected: '#688c52',
    coordOnLight: '#86a666',
    coordOnDark: '#ffffdd',
  },
  blue: {
    id: 'blue',
    name: 'Niebieska',
    light: '#dee3e6',
    dark: '#8ca2ad',
    lastLight: '#c3d887',
    lastDark: '#8eb16d',
    selected: '#648573',
    coordOnLight: '#8ca2ad',
    coordOnDark: '#dee3e6',
  },
  slate: {
    id: 'slate',
    name: 'Łupek',
    light: '#d9d9d9',
    dark: '#7d7d7d',
    lastLight: '#c9d478',
    lastDark: '#99a34c',
    selected: '#677c5c',
    coordOnLight: '#7d7d7d',
    coordOnDark: '#d9d9d9',
  },
};

export interface TimeControl {
  id: string;
  label: string;
  category: 'Bullet' | 'Blitz' | 'Rapid' | 'Bez zegara';
  initialSeconds: number; // 0 = unlimited
  incrementSeconds: number;
}

export const TIME_CONTROLS: TimeControl[] = [
  { id: '1+0', label: '1+0', category: 'Bullet', initialSeconds: 60, incrementSeconds: 0 },
  { id: '2+1', label: '2+1', category: 'Bullet', initialSeconds: 120, incrementSeconds: 1 },
  { id: '3+0', label: '3+0', category: 'Blitz', initialSeconds: 180, incrementSeconds: 0 },
  { id: '3+2', label: '3+2', category: 'Blitz', initialSeconds: 180, incrementSeconds: 2 },
  { id: '5+0', label: '5+0', category: 'Blitz', initialSeconds: 300, incrementSeconds: 0 },
  { id: '10+0', label: '10+0', category: 'Rapid', initialSeconds: 600, incrementSeconds: 0 },
  { id: 'unlimited', label: '∞', category: 'Bez zegara', initialSeconds: 0, incrementSeconds: 0 },
];

export type GameMode = 'bot' | 'local' | 'puzzle';

export interface GameConfig {
  mode: GameMode;
  playerSide: Side; // relevant when mode === 'bot'
  botDifficulty: BotDifficulty;
  timeControl: TimeControl;
  wolfStartCol: 1 | 3 | 5 | 7;
  firstTurn: Side;
}

export const DEFAULT_GAME_CONFIG: GameConfig = {
  mode: 'bot',
  playerSide: 'sheep',
  botDifficulty: 2,
  timeControl: TIME_CONTROLS[2], // 3+0 Blitz
  wolfStartCol: 3, // d8
  firstTurn: 'sheep',
};
