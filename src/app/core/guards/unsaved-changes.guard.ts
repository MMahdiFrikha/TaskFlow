import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { ConfirmDialogService } from '../services/confirm-dialog.service';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = component => {
  if (!component.hasUnsavedChanges()) {
    return true;
  }

  const confirmDialog = inject(ConfirmDialogService);
  return confirmDialog.confirm({
    title: 'Modifications non enregistrées',
    message: 'Vous avez des modifications non enregistrées dans ce formulaire. Voulez-vous vraiment quitter cette page ?',
    confirmLabel: 'Quitter',
    cancelLabel: 'Rester'
  });
};
