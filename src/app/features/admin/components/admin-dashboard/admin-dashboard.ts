import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard.html'
})
export class AdminDashboard implements OnInit {
  private projectService = inject(ProjectService);
  private userService = inject(UserService);

  readonly projects = this.projectService.projects;
  readonly users = this.userService.users;

  totalTasks = computed(() =>
    this.projects().reduce((sum, p) => sum + p.tasks.length, 0)
  );

  completedTasks = computed(() =>
    this.projects().reduce(
      (sum, p) => sum + p.tasks.filter(t => t.status === 'Terminé').length,
      0
    )
  );

  totalBudget = computed(() =>
    this.projects().reduce((sum, p) => sum + p.budget, 0)
  );

  activeUsersCount = computed(() =>
    this.users().filter(u => u.active).length
  );

  ngOnInit(): void {
    this.projectService.getProjects().subscribe();
    this.userService.getUsers().subscribe();
  }
}
