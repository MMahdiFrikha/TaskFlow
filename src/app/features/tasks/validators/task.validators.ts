import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const noWhitespaceOnlyValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  return value.trim().length === 0 ? { whitespaceOnly: true } : null;
};

export const futureOrTodayDateValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const rawDate = control.value;
  if (!rawDate || typeof rawDate !== 'string') {
    return null;
  }

  const parts = rawDate.split('-').map(Number);
  const target =
    parts.length === 3 && parts.every(n => !isNaN(n))
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date(rawDate);

  if (isNaN(target.getTime())) {
    return { invalidDate: true };
  }
  target.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return target.getTime() < today.getTime() ? { pastDate: true } : null;
};

export const completedRequiresDueDateValidator: ValidatorFn = (
  group: AbstractControl
): ValidationErrors | null => {
  const status = group.get('status')?.value;
  const dueDate = group.get('dueDate')?.value;

  if (status === 'Terminé' && (!dueDate || String(dueDate).trim() === '')) {
    return { completedRequiresDueDate: true };
  }
  return null;
};
