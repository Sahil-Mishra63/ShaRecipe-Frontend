import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { RegisterPayload } from '../../../core/models/auth.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {

   name = '';
  email = '';
  password = '';
  confirmPassword = '';

  role: 'USER' | 'RECIPE_CREATOR' = 'USER';

  showPassword = false;
  loading = false;
  errorMessage = '';

  constructor(private authService: AuthService) {}

  onRegister(): void {

    this.errorMessage = '';

    if (!this.name.trim() || !this.email.trim() ||
        !this.password || !this.confirmPassword) {
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    if (this.password.length < 8) {
      this.errorMessage = 'Password must contain at least 8 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    const payload: RegisterPayload = {
      name: this.name.trim(),
      email: this.email.trim(),
      password: this.password,
      role: this.role
    };

    this.loading = true;

    this.authService.register(payload).subscribe({
      next: response => {
        this.loading = false;
        this.authService.redirectByRole(response.user.role);
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Registration failed. Please try again.';
      }
    });
  }

}
