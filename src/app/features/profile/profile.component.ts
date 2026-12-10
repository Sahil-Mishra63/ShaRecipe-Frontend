
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ProfileService } from '../../core/services/profile.service';
import { AuthService } from '../../core/services/auth.service';

import { ProfileUser } from '../../core/models/auth.model';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './profile.component.html',
    styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit, OnDestroy {

    profile: ProfileUser | null = null;

    loading = true;
    saving = false;
    editMode = false;

    selectedImage: File | null = null;
    previewUrl: string | null = null;
    imageUploading = false;

    errorMessage = '';
    successMessage = '';

    dietaryPreferencesText = '';
    allergiesText = '';

    constructor(
        private profileService: ProfileService,
        private authService: AuthService
    ) {}

    ngOnInit(): void {
        this.loadProfile();
    }

    loadProfile(): void {
        this.loading = true;
        this.errorMessage = '';

        this.profileService.getMyProfile().subscribe({
            next: (response) => {
                this.profile = response.user;

                this.dietaryPreferencesText =
                    response.user.dietaryPreferences.join(', ');

                this.allergiesText =
                    response.user.allergies.join(', ');

                this.loading = false;
            },
            error: (error) => {
                console.error('Profile loading error:', error);

                this.errorMessage =
                    error.error?.message || 'Unable to load your profile.';

                this.loading = false;
            }
        });
    }

    enableEdit(): void {
        if (!this.profile) return;

        this.editMode = true;
        this.successMessage = '';
        this.errorMessage = '';
    }

    cancelEdit(): void {
        if (!this.profile) return;

        this.dietaryPreferencesText =
            this.profile.dietaryPreferences.join(', ');

        this.allergiesText =
            this.profile.allergies.join(', ');

        this.editMode = false;
        this.errorMessage = '';
    }

    saveProfile(): void {
        if (!this.profile) return;

        const name = this.profile.name.trim();

        if (!name) {
            this.errorMessage = 'Name cannot be empty.';
            return;
        }

        const payload = {
            name,
            dietaryPreferences: this.dietaryPreferencesText
                .split(',')
                .map(item => item.trim())
                .filter(Boolean),

            allergies: this.allergiesText
                .split(',')
                .map(item => item.trim())
                .filter(Boolean)
        };

        this.saving = true;
        this.errorMessage = '';
        this.successMessage = '';

        this.profileService.updateMyProfile(payload).subscribe({
            next: (response) => {
                this.profile = response.user;

                this.dietaryPreferencesText =
                    response.user.dietaryPreferences.join(', ');

                this.allergiesText =
                    response.user.allergies.join(', ');

                this.authService.updateStoredUser(response.user.name);

                this.editMode = false;
                this.saving = false;
                this.successMessage = response.message;
            },
            error: (error) => {
                console.error('Profile update error:', error);

                this.errorMessage =
                    error.error?.message || 'Unable to update your profile.';

                this.saving = false;
            }
        });
    }

    get roleLabel(): string {
        switch (this.profile?.role) {
            case 'ADMIN':
                return 'Administrator';

            case 'RECIPE_CREATOR':
                return 'Recipe Creator';

            case 'USER':
                return 'Member';

            default:
                return 'Member';
        }
    }

    get initials(): string {
        return this.profile?.name
            ?.split(' ')
            .filter(Boolean)
            .map(part => part.charAt(0))
            .join('')
            .substring(0, 2)
            .toUpperCase() || 'U';
    }



  onImageSelected(event: Event): void {
      const input = event.target as HTMLInputElement;
      const file = input.files?.[0];

      if (!file) return;

      if (!file.type.startsWith('image/')) {
          this.errorMessage = 'Please select a valid image file.';
          input.value = '';
          return;
      }

      if (file.size > 10 * 1024 * 1024) {
          this.errorMessage = 'Image size must be less than 10MB.';
          input.value = '';
          return;
      }

      if (this.previewUrl) {
          URL.revokeObjectURL(this.previewUrl);
      }

      this.selectedImage = file;
      this.previewUrl = URL.createObjectURL(file);

      this.errorMessage = '';
      this.successMessage = '';
  }

  uploadSelectedImage(): void {
      if (!this.selectedImage || !this.profile) return;

      this.imageUploading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.profileService.uploadProfileImage(this.selectedImage).subscribe({
          next: (response) => {
              this.profile = response.user;

              this.authService.updateStoredUser(
                  response.user.name,
                  response.user.profileImage
              );

              this.selectedImage = null;

              if (this.previewUrl) {
                  URL.revokeObjectURL(this.previewUrl);
                  this.previewUrl = null;
              }

              this.imageUploading = false;
              this.successMessage = response.message;
          },
          error: (error) => {
              console.error('Profile image upload error:', error);

              this.errorMessage =
                  error.error?.message || 'Unable to upload profile picture.';

              this.imageUploading = false;
          }
      });
  }

  cancelImageSelection(): void {
      this.selectedImage = null;

      if (this.previewUrl) {
          URL.revokeObjectURL(this.previewUrl);
          this.previewUrl = null;
      }
  }

  ngOnDestroy(): void {
      if (this.previewUrl) {
          URL.revokeObjectURL(this.previewUrl);
      }
  }

}
