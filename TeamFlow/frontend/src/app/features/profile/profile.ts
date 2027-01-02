
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../core/services/auth';

import {
  ProfileService,
  UserProfile,
  UpdateProfileRequest
} from '../../core/services/profile';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  user: UserProfile | null = null;

  isLoading = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  isChangingPassword = false;

  passwordError = '';
  passwordSuccess = '';
  constructor(
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef,
    private authService: Auth,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.profileService.getProfile().subscribe({
      next: (response) => {
        this.user = response.user;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Profile loading error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load profile.';

        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  updateProfile(): void {
    if (!this.user || this.isSaving) return;

    const data: UpdateProfileRequest = {
      name: this.user.name.trim(),
      email: this.user.email.trim()
    };

    if (!data.name || !data.email) {
      this.errorMessage = 'Name and email are required.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.profileService.updateProfile(data).subscribe({
      next: (response) => {
        this.user = response.user;
        this.successMessage = 'Profile updated successfully.';
        this.isSaving = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Profile update error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to update profile.';

        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

changePassword(): void {
  this.passwordError = '';
  this.passwordSuccess = '';

  if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
    this.passwordError = 'Please fill in all password fields.';
    return;
  }

  if (this.newPassword.length < 8) {
    this.passwordError = 'New password must be at least 8 characters.';
    return;
  }

  if (this.newPassword !== this.confirmPassword) {
    this.passwordError = 'New passwords do not match.';
    return;
  }

  if (this.currentPassword === this.newPassword) {
    this.passwordError = 'New password must be different from current password.';
    return;
  }

  this.isChangingPassword = true;

  this.profileService.changePassword({
    currentPassword: this.currentPassword,
    newPassword: this.newPassword
  }).subscribe({
    next: (response) => {
      this.passwordSuccess =
        response.message || 'Password changed successfully.';

      this.currentPassword = '';
      this.newPassword = '';
      this.confirmPassword = '';

      this.isChangingPassword = false;
      this.cdr.markForCheck();
    },
    error: (error) => {
      this.passwordError =
        error.error?.message || 'Unable to change password.';

      this.isChangingPassword = false;
      this.cdr.markForCheck();
    }
  });
  }
  logout(): void {
  this.authService.logout();
  this.router.navigate(['/login']);
  }
}
