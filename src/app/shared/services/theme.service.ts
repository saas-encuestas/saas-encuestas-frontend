import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Theme {
  id: string;
  name: string;
  swatch: string;
  vars: Record<string, string>;
}

export const THEMES: Theme[] = [
  {
    id: 'default',
    name: 'Default',
    swatch: '#6366f1',
    vars: {
      '--color-primary':       '#6366f1',
      '--color-primary-hover': '#4f46e5',
      '--color-primary-light': '#eef2ff',
      '--color-primary-ring':  'rgba(99, 102, 241, 0.1)',
      '--font-family':         "'Inter', system-ui, sans-serif"
    }
  },
  {
    id: 'davivienda',
    name: 'Davivienda',
    swatch: '#C8102E',
    vars: {
      '--color-primary':       '#C8102E',
      '--color-primary-hover': '#a00d25',
      '--color-primary-light': '#fff0f2',
      '--color-primary-ring':  'rgba(200, 16, 46, 0.1)',
      '--font-family':         "'Roboto', sans-serif"
    }
  }
];

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly STORAGE_KEY = 'encuestas_theme';

  readonly themes = THEMES;

  private readonly currentSubject = new BehaviorSubject<Theme>(THEMES[0]);
  readonly current$ = this.currentSubject.asObservable();

  get current(): Theme {
    return this.currentSubject.value;
  }

  constructor() {
    const savedId = localStorage.getItem(this.STORAGE_KEY);
    const saved = THEMES.find(t => t.id === savedId) ?? THEMES[0];
    this.apply(saved);
  }

  apply(theme: Theme): void {
    const root = document.documentElement;
    Object.entries(theme.vars).forEach(([prop, val]) =>
      root.style.setProperty(prop, val)
    );
    this.currentSubject.next(theme);
    localStorage.setItem(this.STORAGE_KEY, theme.id);
  }
}
