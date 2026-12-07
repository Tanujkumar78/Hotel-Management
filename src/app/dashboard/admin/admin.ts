import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  Appointment,
  AuthUser,
  DashboardStats,
} from '../../core/models/hospital.models';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { AppointmentService } from '../../services/appointment';
import { UserService } from '../../services/user';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css'],
})
export class AdminDashboardComponent implements OnInit {
  admin: AuthUser | null = null;
  stats: DashboardStats = {
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    scheduledAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
    totalLocations: 0,
    totalRevenuePaid: 0,
    pendingPayments: 0,
    branchStats: [],
  };
  recentAppointments: Appointment[] = [];
  loading = true;

  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly appointmentService: AppointmentService,
    private readonly notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.admin = this.authService.getCurrentUser();
    this.loadDashboardData(false);
  }

  loadDashboardData(notifyOnSuccess = true): void {
    this.loading = true;

    this.userService.getDashboardStats().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.loading = false;
        if (notifyOnSuccess) {
          this.notification.info('Dashboard stats refreshed.', 'Updated');
        }
      },
      error: (err) => {
        this.notification.error(
          err?.error?.message || 'Failed to load dashboard stats.',
        );
        this.loading = false;
      },
    });

    this.appointmentService.getAppointments().subscribe({
      next: (apps) => {
        this.recentAppointments = apps.slice(0, 6);
      },
    });
  }

  logout(): void {
    this.notification.info('You have been signed out.', 'Logged Out');
    this.authService.logout();
  }
}
