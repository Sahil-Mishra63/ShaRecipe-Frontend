import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { routes } from '../../app.routes';
import { AdminService, AdminDashboardStats, AdminRecentUser } from '../../core/services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit{

  loading = true;
  errorMessage = '';

  stats: AdminDashboardStats = {
    totalUsers: 0,
    normalUsers: 0,
    recipeCreators: 0,
    totalRecipes: 0,
    publishedRecipes: 0,
    draftRecipes: 0,
    totalComments: 0,
    totalRatings: 0
  };

  recentUsers: AdminRecentUser[] = [];

  constructor(private adminService: AdminService) {}

  // Loads dashboard statistics when the component initializes.
  ngOnInit(): void {
    this.loadDashboard();
  }

  // Fetches platform statistics and recently registered users.
  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.adminService.getDashboardStats().subscribe({
      next: (response) => {
        if (response.success) {
          this.stats = response.stats;
          this.recentUsers = response.recentUsers || [];
        }

        this.loading = false;
      },
      error: (error) => {
        console.error('Admin dashboard error:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load dashboard information. Please try again.';

        this.loading = false;
      }
    });
  }

  // Converts role values into readable labels for the dashboard.
  getRoleLabel(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'Admin';
      case 'RECIPE_CREATOR':
        return 'Creator';
      default:
        return 'User';
    }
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

  // Formats dates using the Indian date format.
  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

}
