import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';
import { ConfirmDialog } from './shared/components/confirm-dialog/confirm-dialog';
import { FavoritesService } from './core/services/favorites.service';
import { RecentProjectsService } from './core/services/recent-projects.service';
import { NotificationService } from './core/services/notification.service';
import { ThemeService } from './core/services/theme.service';
import { AuthService } from './core/services/auth.service';
import { NavigationHistoryService } from './core/services/navigation-history.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, ConfirmDialog],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private router = inject(Router);
  private navigationHistory = inject(NavigationHistoryService);
  readonly favoritesService = inject(FavoritesService);
  readonly recentProjectsService = inject(RecentProjectsService);
  readonly notificationService = inject(NotificationService);
  readonly themeService = inject(ThemeService);
  readonly authService = inject(AuthService);

  title = 'TaskFlow';
  isNavigating = signal<boolean>(false);

  constructor() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.isNavigating.set(true);
      } else if (event instanceof NavigationEnd) {
        this.isNavigating.set(false);
        console.log('[Router] Navigation terminée :', event.urlAfterRedirects);
      } else if (event instanceof NavigationCancel || event instanceof NavigationError) {
        this.isNavigating.set(false);
      }
    });
  }

  toggleAdminMode(): void {
    this.authService.toggleAdmin();
    const active = this.authService.isAdmin();
    this.notificationService.show(
      active ? 'Mode Administrateur activé.' : 'Mode Administrateur désactivé.'
    );
    if (!active && this.router.url.startsWith('/admin')) {
      this.router.navigate(['/projects']);
    }
  }
}
