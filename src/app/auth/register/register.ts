import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HospitalLocation } from '../../core/models/hospital.models';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { LocationService } from '../../services/location';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class RegisterComponent implements OnInit {
  name = '';
  email = '';
  password = '';
  role: 'patient' | 'doctor' = 'patient';
  phone = '';
  age: number | null = null;
  gender = '';
  bloodGroup = '';
  specialization = '';
  fee: number | null = null;
  locationId = '';
  locations: HospitalLocation[] = [];

  loading = false;

  constructor(
    private readonly authService: AuthService,
    private readonly locationService: LocationService,
    private readonly notification: NotificationService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.locationService.getLocations(true).subscribe({
      next: (locs) => (this.locations = locs),
    });
  }

  register(): void {
    if (!this.name.trim() || !this.email.trim() || this.password.length < 3) {
      this.notification.warning(
        'Please enter name, valid email, and password (min 3 characters).',
        'Validation',
      );
      return;
    }

    this.loading = true;

    this.authService
      .register({
        name: this.name.trim(),
        email: this.email.trim(),
        password: this.password,
        role: this.role,
        phone: this.phone.trim(),
        ...(this.role === 'patient'
          ? {
              age: Number(this.age ?? 0),
              gender: this.gender || 'Unspecified',
              bloodGroup: this.bloodGroup || '',
            }
          : {
              specialization: this.specialization.trim() || 'General',
              fee: Number(this.fee ?? 500),
              locationId: this.locationId || undefined,
            }),
      })
      .subscribe({
        next: () => {
          this.loading = false;
          this.notification.success(
            'Account created successfully! Please sign in.',
            'Registered',
          );
          this.router.navigate(['/auth/login']);
        },
        error: (err) => {
          this.loading = false;
          const msg = err?.error?.message;
          this.notification.error(
            Array.isArray(msg)
              ? msg.join(', ')
              : msg || 'Registration failed. Please check your details.',
            'Registration Error',
          );
        },
      });
  }
}
