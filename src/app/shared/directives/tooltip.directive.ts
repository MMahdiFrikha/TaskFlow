import { Directive, ElementRef, HostListener, OnDestroy, Renderer2, input } from '@angular/core';

@Directive({
  selector: '[appTooltip]',
  standalone: true
})
export class TooltipDirective implements OnDestroy {
  tooltipText = input.required<string>({ alias: 'appTooltip' });
  private tooltipElement: HTMLElement | null = null;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) {}

  @HostListener('mouseenter')
  onMouseEnter(): void {
    const text = this.tooltipText();
    if (!text || this.tooltipElement) {
      return;
    }

    this.renderer.setStyle(this.el.nativeElement, 'position', 'relative');
    this.tooltipElement = this.renderer.createElement('span');

    const textNode = this.renderer.createText(text);
    this.renderer.appendChild(this.tooltipElement, textNode);

    const classes = [
      'absolute',
      'left-0',
      'top-full',
      'mt-1',
      'z-50',
      'max-w-xs',
      'w-max',
      'px-2.5',
      'py-1.5',
      'bg-slate-900',
      'text-white',
      'text-xs',
      'rounded-md',
      'shadow-lg',
      'pointer-events-none'
    ];
    for (const cls of classes) {
      this.renderer.addClass(this.tooltipElement, cls);
    }

    this.renderer.appendChild(this.el.nativeElement, this.tooltipElement);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.removeTooltip();
  }

  ngOnDestroy(): void {
    this.removeTooltip();
  }

  private removeTooltip(): void {
    if (this.tooltipElement) {
      this.renderer.removeChild(this.el.nativeElement, this.tooltipElement);
      this.tooltipElement = null;
    }
  }
}
