import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {

   email = '';
  submitted = false;

  onSubmit(): void {
    if (!this.email.trim()) {
      return;
    }

    // UI demonstration only.
    // Connect this to the backend reset-password API later.
    this.submitted = true;
  }
}
