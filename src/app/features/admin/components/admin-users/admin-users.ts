import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-users.html'
})
export class AdminUsers implements OnInit {
  private userService = inject(UserService);

  readonly users = this.userService.users;

  ngOnInit(): void {
    this.userService.getUsers().subscribe();
  }
}
