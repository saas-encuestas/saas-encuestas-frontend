import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ThemeService, Theme } from '../../services/theme.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  private readonly themeService = inject(ThemeService);
  readonly themes = this.themeService.themes;

  get currentTheme(): Theme {
    return this.themeService.current;
  }

  selectTheme(theme: Theme): void {
    this.themeService.apply(theme);
  }
}
