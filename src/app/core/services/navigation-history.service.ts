import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class NavigationHistoryService {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  private currentUrl = '';
  private lastNonFormUrl: string | null = null;
  private savedScroll: { x: number; y: number } | null = null;
  private shouldRestoreScroll = false;

  constructor() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        if (
          isPlatformBrowser(this.platformId) &&
          this.currentUrl &&
          !this.isFormRoute(this.currentUrl) &&
          this.isFormRoute(event.url)
        ) {
          this.savedScroll = { x: window.scrollX, y: window.scrollY };
        }
      } else if (event instanceof NavigationEnd) {
        const nextUrl = event.urlAfterRedirects;
        if (this.currentUrl && !this.isFormRoute(this.currentUrl)) {
          this.lastNonFormUrl = this.currentUrl;
        }
        this.currentUrl = nextUrl;

        if (this.shouldRestoreScroll && this.savedScroll && isPlatformBrowser(this.platformId)) {
          const pos = this.savedScroll;
          this.shouldRestoreScroll = false;
          this.savedScroll = null;
          this.restoreScroll(pos);
        } else {
          this.shouldRestoreScroll = false;
        }
      } else if (event instanceof NavigationCancel || event instanceof NavigationError) {
        this.shouldRestoreScroll = false;
      }
    });
  }

  getReturnUrl(fallback: string): string {
    return this.lastNonFormUrl ?? fallback;
  }

  navigateBack(fallback: string): void {
    const targetUrl = this.getReturnUrl(fallback);
    this.shouldRestoreScroll = this.savedScroll !== null;
    this.router.navigateByUrl(targetUrl);
  }

  private restoreScroll(pos: { x: number; y: number }): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo({ left: pos.x, top: pos.y, behavior: 'instant' });
      });
    });
  }

  private isFormRoute(url: string): boolean {
    const path = url.split('?')[0];
    return (
      path === '/projects/new' ||
      /^\/projects\/\d+\/edit$/.test(path) ||
      /^\/projects\/\d+\/tasks\/new$/.test(path) ||
      /^\/projects\/\d+\/tasks\/\d+\/edit$/.test(path)
    );
  }
}
