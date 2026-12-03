import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ViewMode = 'tasks' | 'users';

@Component({
  selector: 'app-view-toggle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './view-toggle.html'
})
export class ViewToggle {
  activeView = input.required<ViewMode>();
  viewChange = output<ViewMode>();

  selectView(view: ViewMode): void {
    this.viewChange.emit(view);
  }
}
