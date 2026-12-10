import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notificationService = inject(NotificationService);

  if (authService.isAdmin()) {
    return true;
  }

  notificationService.show(
    'Accès refusé : activez le mode Admin pour accéder à cette section.',
    () => {
      authService.setAdmin(true);
      router.navigateByUrl(state.url);
    },
    'Activer Admin'
  );
  return router.createUrlTree(['/projects']);
};
