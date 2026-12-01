import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly dark = signal(this.initialTheme());

  constructor() {
    this.apply();
  }

  toggle(): void {
    this.dark.update((d) => !d);
    localStorage.setItem(STORAGE_KEY, this.dark() ? 'dark' : 'light');
    this.apply();
  }

  // escolha salva > preferência do sistema operacional
  private initialTheme(): boolean {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private apply(): void {
    document.documentElement.classList.toggle('dark', this.dark());
  }
}
