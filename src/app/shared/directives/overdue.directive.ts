import { Directive, HostBinding, computed, input } from '@angular/core';

@Directive({
  selector: '[appOverdue]',
  standalone: true
})
export class OverdueDirective {
  dueDate = input<string | null | undefined>();
  done = input<boolean>(false);

  isOverdue = computed(() => {
    const rawDate = this.dueDate();
    if (this.done() || !rawDate) {
      return false;
    }

    const parts = rawDate.split('-').map(Number);
    const target =
      parts.length === 3 && parts.every(n => !isNaN(n))
        ? new Date(parts[0], parts[1] - 1, parts[2])
        : new Date(rawDate);

    if (isNaN(target.getTime())) {
      return false;
    }
    target.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return target.getTime() < today.getTime();
  });

  @HostBinding('class')
  get overdueClasses(): string {
    return this.isOverdue() ? 'border-red-500 bg-red-50 dark:bg-red-950/40' : '';
  }
}
