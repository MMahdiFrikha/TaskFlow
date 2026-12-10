import { Directive, HostBinding, Optional, Self } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appShowError]',
  standalone: true
})
export class ShowErrorDirective {
  constructor(@Optional() @Self() private control: NgControl | null) {}

  @HostBinding('class.border-red-500')
  get isInvalid(): boolean {
    const ctrl = this.control?.control;
    return Boolean(ctrl && ctrl.invalid && (ctrl.touched || ctrl.dirty));
  }

  @HostBinding('class.border-emerald-500')
  get isValid(): boolean {
    const ctrl = this.control?.control;
    return Boolean(ctrl && ctrl.valid && (ctrl.touched || ctrl.dirty));
  }
}
