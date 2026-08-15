import { browser } from '$app/environment';
import { cloneConfig, DEFAULT_ORTHOGRAPHY, DISTINCION_PRESET } from '$lib/data/mappings';
import type { ConsonantPhoneme, OrthographyConfig } from '$lib/espangul/types';

const CONFIG_KEY = 'espangul:orthography:v1';
const PREFS_KEY = 'espangul:preferences:v1';
const LEARN_KEY = 'espangul:learn:v1';

type Theme = 'light' | 'dark' | 'system';

class AppState {
  config = $state<OrthographyConfig>(cloneConfig(DEFAULT_ORTHOGRAPHY));
  theme = $state<Theme>('system');
  learned = $state<string[]>([]);

  constructor() {
    if (!browser) return;
    try {
      const storedConfig = JSON.parse(localStorage.getItem(CONFIG_KEY) ?? 'null');
      if (storedConfig?.schemaVersion === 1) this.config = storedConfig.value;
      const storedPrefs = JSON.parse(localStorage.getItem(PREFS_KEY) ?? 'null');
      if (storedPrefs?.schemaVersion === 1) this.theme = storedPrefs.theme;
      const storedLearn = JSON.parse(localStorage.getItem(LEARN_KEY) ?? 'null');
      if (storedLearn?.schemaVersion === 1) this.learned = storedLearn.completed;
    } catch {
      this.config = cloneConfig(DEFAULT_ORTHOGRAPHY);
    }
    this.applyTheme();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (this.theme === 'system') this.applyTheme();
    });
  }

  private saveConfig() {
    if (browser) localStorage.setItem(CONFIG_KEY, JSON.stringify({ schemaVersion: 1, value: this.config }));
  }

  setMapping(phoneme: ConsonantPhoneme, jamo: string) {
    this.config.consonants[phoneme] = jamo;
    this.config = cloneConfig(this.config);
    this.saveConfig();
  }

  usePreset(preset: 'default' | 'distincion') {
    this.config = cloneConfig(preset === 'default' ? DEFAULT_ORTHOGRAPHY : DISTINCION_PRESET);
    this.saveConfig();
  }

  resetConfig() { this.usePreset('default'); }

  setTheme(theme: Theme) {
    this.theme = theme;
    if (browser) localStorage.setItem(PREFS_KEY, JSON.stringify({ schemaVersion: 1, theme }));
    this.applyTheme();
  }

  applyTheme() {
    if (!browser) return;
    const dark = this.theme === 'dark' || (this.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  }

  toggleLearned(id: string) {
    this.learned = this.learned.includes(id)
      ? this.learned.filter((item) => item !== id)
      : [...this.learned, id];
    if (browser) localStorage.setItem(LEARN_KEY, JSON.stringify({ schemaVersion: 1, completed: this.learned }));
  }

  resetLearning() {
    this.learned = [];
    if (browser) localStorage.setItem(LEARN_KEY, JSON.stringify({ schemaVersion: 1, completed: [] }));
  }
}

export const appState = new AppState();
