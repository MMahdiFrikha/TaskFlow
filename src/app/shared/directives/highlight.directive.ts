import { DOCUMENT } from '@angular/common';
import { Directive, ElementRef, HostListener, Renderer2, inject, input } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  standalone: true
})
export class HighlightDirective {
  private document = inject(DOCUMENT);
  highlightColor = input<string>('', { alias: 'appHighlight' });
  private originalColor = '';

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) {}

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.originalColor = this.el.nativeElement.style.backgroundColor;
    const isDark = this.document.documentElement.classList.contains('dark');
    const defaultColor = isDark ? 'rgba(148, 163, 184, 0.14)' : '#f1f5f9';
    const color = this.highlightColor() || defaultColor;
    this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', color);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', this.originalColor);
  }
}
