import { Component, HostListener, OnInit, computed, effect, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskPriority, TaskStatus } from '../../../projects/models/task.model';
import { UserService } from '../../../../core/services/user.service';
import {
  completedRequiresDueDateValidator,
  futureOrTodayDateValidator,
  noWhitespaceOnlyValidator
} from '../../validators/task.validators';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css'
})
export class TaskForm implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);

  projectName = input<string>('');
  taskToEdit = input<Task | null>(null);
  saving = input<boolean>(false);
  errorMessage = input<string | null>(null);
  successMessage = input<string | null>(null);

  saveTask = output<Task>();
  cancelForm = output<void>();

  readonly users = this.userService.users;
  readonly priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];
  readonly statuses: TaskStatus[] = ['En attente', 'En cours', 'Terminé'];

  readonly isEditMode = computed(() => this.taskToEdit() !== null);

  readonly taskForm = this.fb.group(
    {
      title: ['', [Validators.required, Validators.minLength(3), noWhitespaceOnlyValidator]],
      description: ['', [Validators.maxLength(200)]],
      priority: ['Moyenne' as TaskPriority, [Validators.required]],
      status: ['En attente' as TaskStatus, [Validators.required]],
      dueDate: ['', [Validators.required, futureOrTodayDateValidator]],
      assigneeId: [null as number | null]
    },
    { validators: [completedRequiresDueDateValidator] }
  );

  constructor() {
    effect(() => {
      const existing = this.taskToEdit();
      if (existing) {
        this.taskForm.reset({
          title: '',
          description: '',
          priority: 'Moyenne',
          status: 'En attente',
          dueDate: '',
          assigneeId: null
        });
        this.taskForm.patchValue({
          title: existing.title,
          description: existing.description ?? '',
          priority: existing.priority,
          status: existing.status,
          dueDate: existing.dueDate ?? '',
          assigneeId: existing.assigneeId ?? null
        });
      } else {
        this.resetToDefaults();
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.saving()) {
      this.onCancel();
    }
  }

  ngOnInit(): void {
    this.userService.getUsers().subscribe();
  }

  get titleCtrl() {
    return this.taskForm.controls.title;
  }

  get descriptionCtrl() {
    return this.taskForm.controls.description;
  }

  get priorityCtrl() {
    return this.taskForm.controls.priority;
  }

  get statusCtrl() {
    return this.taskForm.controls.status;
  }

  get dueDateCtrl() {
    return this.taskForm.controls.dueDate;
  }

  get assigneeIdCtrl() {
    return this.taskForm.controls.assigneeId;
  }

  get descriptionLength(): number {
    return (this.descriptionCtrl.value ?? '').length;
  }

  isFieldInvalid(controlName: keyof typeof this.taskForm.controls): boolean {
    const ctrl = this.taskForm.controls[controlName];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  isFieldValid(controlName: keyof typeof this.taskForm.controls): boolean {
    const ctrl = this.taskForm.controls[controlName];
    return ctrl.valid && (ctrl.touched || ctrl.dirty);
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const raw = this.taskForm.getRawValue();
    const existing = this.taskToEdit();

    const submittedTask: Task = {
      id: existing ? existing.id : 0,
      title: (raw.title ?? '').trim(),
      priority: (raw.priority ?? 'Moyenne') as TaskPriority,
      status: (raw.status ?? 'En attente') as TaskStatus,
      dueDate: raw.dueDate || undefined,
      description: raw.description?.trim() ? raw.description.trim() : undefined,
      assigneeId: raw.assigneeId !== null && raw.assigneeId !== undefined ? Number(raw.assigneeId) : undefined
    };

    console.log('[TaskForm] Données soumises :', submittedTask);
    this.saveTask.emit(submittedTask);

    if (!this.isEditMode()) {
      this.resetToDefaults();
    }
  }

  onCancel(): void {
    this.cancelForm.emit();
  }

  private resetToDefaults(): void {
    this.taskForm.reset({
      title: '',
      description: '',
      priority: 'Moyenne',
      status: 'En attente',
      dueDate: '',
      assigneeId: null
    });
  }
}
