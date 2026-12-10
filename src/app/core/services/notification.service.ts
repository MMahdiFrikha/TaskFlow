import { Injectable, signal } from '@angular/core';

export interface ToastNotification {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  readonly notification = signal<ToastNotification | null>(null);
  private timer: ReturnType<typeof setTimeout> | null = null;

  show(message: string, undoAction?: () => void, actionLabel = 'Annuler'): void {
    this.notification.set({
      message,
      actionLabel: undoAction ? actionLabel : undefined,
      onAction: undoAction
    });

    if (this.timer) {
      clearTimeout(this.timer);
    }
    const duration = undoAction ? 5500 : 3000;
    this.timer = setTimeout(() => {
      this.notification.set(null);
      this.timer = null;
    }, duration);
  }

  triggerAction(): void {
    const current = this.notification();
    this.clear();
    if (current?.onAction) {
      current.onAction();
    }
  }

  clear(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.notification.set(null);
  }
}
