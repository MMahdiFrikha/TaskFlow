import { Injectable, computed, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private favoriteIds = signal<number[]>([]);

  readonly count = computed(() => this.favoriteIds().length);

  isFavorite(projectId: number): boolean {
    return this.favoriteIds().includes(projectId);
  }

  toggle(projectId: number): void {
    this.favoriteIds.update(ids =>
      ids.includes(projectId)
        ? ids.filter(id => id !== projectId)
        : [...ids, projectId]
    );
  }

  remove(projectId: number): void {
    this.favoriteIds.update(ids => ids.filter(id => id !== projectId));
  }
}
