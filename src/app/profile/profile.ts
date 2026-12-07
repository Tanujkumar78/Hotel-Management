import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthUser, HospitalLocation } from '../core/models/hospital.models';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { LocationService } from '../services/location';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.html',
})
export class ProfileComponent implements OnInit {
  user: AuthUser | null = null;
  locations: HospitalLocation[] = [];
  backRoute = '/auth/login';

  profileForm = {
    name: '',
    phone: '',
    age: 0,
    gender: '',
    bloodGroup: '',
    specialization: '',
    fee: 0,
    locationId: '' as string,
  };

  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  savingProfile = false;
  savingPassword = false;

  constructor(
    private readonly authService: AuthService,
    private readonly locationService: LocationService,
    private readonly notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.backRoute = this.authService.getDashboardRoute(this.user?.role);

    if (this.user?.role === 'doctor') {
      this.locationService.getLocations(true).subscribe({
        next: (locs) => (this.locations = locs),
      });
    }

    this.authService.me().subscribe({
      next: (fresh) => {
        this.user = fresh;
        this.hydrateForm(fresh);
      },
      error: () => {
        if (this.user) this.hydrateForm(this.user);
      },
    });
  }

  private hydrateForm(user: AuthUser): void {
    this.profileForm = {
      name: user.name,
      phone:
        user.doctorProfile?.phone || user.patientProfile?.phone || '',
      age: user.patientProfile?.age ?? 0,
      gender: user.patientProfile?.gender ?? '',
      bloodGroup: user.patientProfile?.bloodGroup ?? '',
      specialization: user.doctorProfile?.specialization ?? '',
      fee: user.doctorProfile?.fee ?? 0,
      locationId: user.doctorProfile?.locationId ?? '',
    };
  }

  saveProfile(): void {
    if (!this.profileForm.name.trim()) {
      this.notification.warning('Name cannot be empty.', 'Validation');
      return;
    }

    this.savingProfile = true;

    const payload =
      this.user?.role === 'doctor'
        ? {
            name: this.profileForm.name.trim(),
            phone: this.profileForm.phone.trim(),
            specialization: this.profileForm.specialization.trim(),
            fee: Number(this.profileForm.fee),
            locationId: this.profileForm.locationId || null,
          }
        : this.user?.role === 'patient'
          ? {
              name: this.profileForm.name.trim(),
              phone: this.profileForm.phone.trim(),
              age: Number(this.profileForm.age),
              gender: this.profileForm.gender,
              bloodGroup: this.profileForm.bloodGroup,
            }
          : {
              name: this.profileForm.name.trim(),
            };

    this.authService.updateProfile(payload).subscribe({
      next: (updated) => {
        this.savingProfile = false;
        this.user = updated;
        this.notification.success('Your profile has been updated.', 'Saved');
      },
      error: (err) => {
        this.savingProfile = false;
        this.notification.error(
          err?.error?.message || 'Could not update profile.',
        );
      },
    });
  }

  changePassword(): void {
    if (
      !this.passwordForm.currentPassword ||
      this.passwordForm.newPassword.length < 3
    ) {
      this.notification.warning(
        'Enter current password and a new password (min 3 chars).',
        'Validation',
      );
      return;
    }

    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.notification.warning(
        'New password and confirmation do not match.',
        'Mismatch',
      );
      return;
    }

    this.savingPassword = true;
    this.authService
      .changePassword({
        currentPassword: this.passwordForm.currentPassword,
        newPassword: this.passwordForm.newPassword,
      })
      .subscribe({
        next: () => {
          this.savingPassword = false;
          this.passwordForm = {
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
          };
          this.notification.success(
            'Password changed successfully!',
            'Security Updated',
          );
        },
        error: (err) => {
          this.savingPassword = false;
          this.notification.error(
            err?.error?.message || 'Could not update password.',
          );
        },
      });
  }
}
