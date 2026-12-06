import { BoardThemeId } from '../config/gameConfig';
import { Language } from '../i18n/translations';

export interface UserPreferences {
  language: Language;
  boardTheme: BoardThemeId;
  soundEnabled: boolean;
  showLegalMoves: boolean;
  showCoords: boolean;
  premovesEnabled: boolean;
  animationsEnabled: boolean;
}

const STORAGE_KEY = 'lisheep_prefs_v2';

export const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'pl',
  boardTheme: 'brown',
  soundEnabled: true,
  showLegalMoves: true,
  showCoords: true,
  premovesEnabled: true,
  animationsEnabled: true,
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      language: parsed.language === 'en' ? 'en' : 'pl',
      boardTheme:
        parsed.boardTheme && ['brown', 'green', 'blue', 'slate'].includes(parsed.boardTheme)
          ? parsed.boardTheme
          : DEFAULT_PREFERENCES.boardTheme,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_PREFERENCES.soundEnabled,
      showLegalMoves:
        typeof parsed.showLegalMoves === 'boolean'
          ? parsed.showLegalMoves
          : DEFAULT_PREFERENCES.showLegalMoves,
      showCoords:
        typeof parsed.showCoords === 'boolean'
          ? parsed.showCoords
          : DEFAULT_PREFERENCES.showCoords,
      premovesEnabled:
        typeof parsed.premovesEnabled === 'boolean'
          ? parsed.premovesEnabled
          : DEFAULT_PREFERENCES.premovesEnabled,
      animationsEnabled:
        typeof parsed.animationsEnabled === 'boolean'
          ? parsed.animationsEnabled
          : DEFAULT_PREFERENCES.animationsEnabled,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / private mode errors
  }
}
