
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  AdminService,
  AdminRecentUser
} from '../../core/services/admin.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.scss'
})
export class AdminUsersComponent implements OnInit {

  users: AdminRecentUser[] = [];

  loading = true;
  errorMessage = '';
  actionMessage = '';
  actionError = '';

  processingUserId: string | null = null;

  searchTerm = '';
  selectedRole = '';

  currentPage = 1;
  limit = 10;
  totalUsers = 0;
  totalPages = 0;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.adminService.getUsers(
      this.currentPage,
      this.limit,
      this.searchTerm,
      this.selectedRole
    ).subscribe({
      next: (response) => {
        this.users = response.users || [];
        this.totalUsers = response.pagination.total;
        this.totalPages = response.pagination.totalPages;
        this.loading = false;
      },
      error: (error) => {
        console.error('Users loading error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load users.';
        this.loading = false;
      }
    });
  }

  searchUsers(): void {
    this.currentPage = 1;
    this.loadUsers();
  }

  filterByRole(): void {
    this.currentPage = 1;
    this.loadUsers();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;

    this.currentPage = page;
    this.loadUsers();
  }

  toggleUserStatus(user: AdminRecentUser): void {
    if (user.role === 'ADMIN' || this.processingUserId) {
      return;
    }

    const action = user.isBlocked ? 'unblock' : 'block';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}'s account?`
    );

    if (!confirmed) return;

    this.processingUserId = user._id;
    this.actionMessage = '';
    this.actionError = '';

    const request = user.isBlocked
      ? this.adminService.unblockUser(user._id)
      : this.adminService.blockUser(user._id);

    request.subscribe({
      next: (response) => {
        user.isBlocked = !user.isBlocked;

        this.actionMessage =
          response.message || `User ${action}ed successfully.`;

        this.processingUserId = null;
      },
      error: (error) => {
        console.error(`${action} user error:`, error);

        this.actionError =
          error.error?.message || `Unable to ${action} user.`;

        this.processingUserId = null;
      }
    });
  }

  getInitials(name: string): string {
    if (!name) return 'U';

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'Admin';
      case 'RECIPE_CREATOR':
        return 'Recipe Creator';
      default:
        return 'User';
    }
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
}
