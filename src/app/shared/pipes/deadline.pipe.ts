import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'deadline',
  standalone: true
})
export class DeadlinePipe implements PipeTransform {
  transform(dueDate: string | null | undefined): string {
    if (!dueDate) {
      return 'Pas d’échéance';
    }

    const parts = dueDate.split('-').map(Number);
    const target =
      parts.length === 3 && parts.every(n => !isNaN(n))
        ? new Date(parts[0], parts[1] - 1, parts[2])
        : new Date(dueDate);

    if (isNaN(target.getTime())) {
      return 'Pas d’échéance';
    }
    target.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffMs = target.getTime() - today.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Aujourd’hui';
    }
    if (diffDays === 1) {
      return 'Demain';
    }
    if (diffDays > 1) {
      return `Dans ${diffDays} jours`;
    }

    const overdueDays = Math.abs(diffDays);
    return `En retard de ${overdueDays} ${overdueDays === 1 ? 'jour' : 'jours'}`;
  }
}
