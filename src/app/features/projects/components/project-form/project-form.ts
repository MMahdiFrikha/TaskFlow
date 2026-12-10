import { Component, HostListener, computed, effect, input, output, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Project, ProjectStatus } from '../../models/project.model';

interface ProjectFormModel {
  name: string;
  description: string;
  status: ProjectStatus | '';
  startDate: string;
  budget: number | null;
}

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css'
})
export class ProjectForm {
  private ngForm = viewChild<NgForm>('projectForm');

  projectToEdit = input<Project | null>(null);
  saving = input<boolean>(false);
  errorMessage = input<string | null>(null);
  successMessage = input<string | null>(null);

  saveProject = output<Project>();
  cancelForm = output<void>();

  readonly statuses: ProjectStatus[] = ['En attente', 'En cours', 'Terminé'];
  readonly isEditMode = computed(() => this.projectToEdit() !== null);

  project: ProjectFormModel = this.createEmptyModel();
  private submitted = false;

  constructor() {
    effect(() => {
      const existing = this.projectToEdit();
      this.submitted = false;
      if (existing) {
        this.project = {
          name: existing.name,
          description: existing.description,
          status: existing.status,
          startDate: existing.startDate,
          budget: existing.budget
        };
      } else {
        this.project = this.createEmptyModel();
      }
    });
  }

  get hasUnsavedChanges(): boolean {
    if (this.submitted) {
      return false;
    }
    return Boolean(this.ngForm()?.dirty);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.saving()) {
      this.onCancel();
    }
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const existing = this.projectToEdit();
    const submittedProject: Project = {
      id: existing ? existing.id : 0,
      name: this.project.name.trim(),
      description: this.project.description.trim(),
      status: this.project.status as ProjectStatus,
      startDate: this.project.startDate,
      budget: Number(this.project.budget),
      tasks: existing ? [...existing.tasks] : []
    };

    this.submitted = true;
    console.log('[ProjectForm] Données soumises :', submittedProject);
    this.saveProject.emit(submittedProject);

    if (!this.isEditMode()) {
      form.resetForm({
        generalInfo: {
          name: '',
          description: '',
          status: ''
        },
        financialInfo: {
          startDate: '',
          budget: null
        }
      });
      this.project = this.createEmptyModel();
    }
  }

  onCancel(): void {
    this.cancelForm.emit();
  }

  private createEmptyModel(): ProjectFormModel {
    return {
      name: '',
      description: '',
      status: '',
      startDate: '',
      budget: null
    };
  }
}
