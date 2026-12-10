import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { User } from '../../features/users/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/users';

  readonly instanceId = Math.random().toString(36).substring(2, 8);

  users = signal<User[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  private loaded = false;

  constructor() {
    console.log(`[UserService] Instance créée — id: ${this.instanceId}`);
  }

  getUsers(forceReload = false): Observable<User[]> {
    if (this.loaded && !forceReload) {
      return of(this.users());
    }

    this.loading.set(true);
    this.error.set(null);

    return this.http.get<User[]>(this.apiUrl).pipe(
      tap(users => {
        this.users.set(users);
        this.loaded = true;
      }),
      catchError(err => {
        console.error('Erreur chargement utilisateurs:', err);
        this.error.set('Impossible de charger les utilisateurs. Vérifiez que json-server tourne sur le port 3000 (npm run api).');
        return of(this.users());
      }),
      finalize(() => this.loading.set(false))
    );
  }

  getUserById(id: number): Observable<User | undefined> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<User>(`${this.apiUrl}/${id}`).pipe(
      catchError(err => {
        console.error(`Erreur chargement utilisateur ${id}:`, err);
        this.error.set(`Impossible de charger l'utilisateur #${id}.`);
        return of(undefined);
      }),
      finalize(() => this.loading.set(false))
    );
  }
}
