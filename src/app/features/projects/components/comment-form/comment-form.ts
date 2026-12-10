import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';
import { User } from '../../../users/models/user.model';
import { ShowErrorDirective } from '../../../../shared/directives/show-error.directive';
import { NotificationService } from '../../../../core/services/notification.service';

export interface ProjectComment {
  id: number;
  author: string;
  email: string;
  content: string;
  createdAt: Date;
}

@Component({
  selector: 'app-comment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ShowErrorDirective],
  templateUrl: './comment-form.html'
})
export class CommentForm {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private notificationService = inject(NotificationService);

  comments = signal<ProjectComment[]>([]);

  readonly commentForm = this.fb.group({
    author: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email], [this.emailExistsValidator()]],
    content: ['', [Validators.required, Validators.minLength(10)]]
  });

  get authorCtrl() {
    return this.commentForm.controls.author;
  }

  get emailCtrl() {
    return this.commentForm.controls.email;
  }

  get contentCtrl() {
    return this.commentForm.controls.content;
  }

  onSubmit(): void {
    if (this.commentForm.invalid || this.commentForm.pending) {
      this.commentForm.markAllAsTouched();
      return;
    }

    const raw = this.commentForm.getRawValue();
    const newComment: ProjectComment = {
      id: Date.now(),
      author: (raw.author ?? '').trim(),
      email: (raw.email ?? '').trim().toLowerCase(),
      content: (raw.content ?? '').trim(),
      createdAt: new Date()
    };

    this.comments.update(list => [newComment, ...list]);
    this.notificationService.show('Commentaire ajouté.');
    this.commentForm.reset({ author: '', email: '', content: '' });
  }

  private emailExistsValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      const value = (control.value ?? '').trim().toLowerCase();
      if (!value) {
        return of(null);
      }

      return timer(350).pipe(
        switchMap(() =>
          this.http.get<User[]>('http://localhost:3000/users').pipe(
            map(users => {
              const exists = users.some(u => u.email.toLowerCase() === value);
              return exists ? { emailExists: true } : null;
            }),
            catchError(() => of(null))
          )
        )
      );
    };
  }
}
