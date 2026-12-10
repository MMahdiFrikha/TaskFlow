import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private platformId = inject(PLATFORM_ID);
  readonly isAdmin = signal<boolean>(false);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('taskflow-admin');
      if (saved === 'true') {
        this.isAdmin.set(true);
      }
    }

    effect(() => {
      const admin = this.isAdmin();
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('taskflow-admin', String(admin));
      }
    });
  }

  setAdmin(value: boolean): void {
    this.isAdmin.set(value);
  }

  toggleAdmin(): void {
    this.isAdmin.update(value => !value);
  }
}
