import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  email = '';
  password = '';

  showPassword = false;
  loading = false;
  errorMessage = '';

  constructor(private authService: AuthService) {}

  onLogin(): void {

    this.errorMessage = '';

    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Please enter your email and password.';
      return;
    }

    this.loading = true;

    this.authService.login({
      email: this.email.trim(),
      password: this.password
    }).subscribe({
      next: response => {
        this.loading = false;
        this.authService.redirectByRole(response.user.role);
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to login. Please try again.';
      }
    });
  }

}
