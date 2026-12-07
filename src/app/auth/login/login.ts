import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  loading = false;

  constructor(
    private readonly authService: AuthService,
    private readonly notification: NotificationService,
    private readonly router: Router,
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (this.authService.isAuthenticated() && user) {
      this.router.navigate([this.authService.getDashboardRoute(user.role)]);
    }
  }

  // fillDemo(email: string, password: string): void {
  //   this.email = email;
  //   this.password = password;
  // }

  login(): void {
    if (!this.email.trim() || !this.password) {
      this.notification.warning('Please enter both email and password.', 'Missing Fields');
      return;
    }

    this.loading = true;

    this.authService.login(this.email.trim(), this.password).subscribe({
      next: (res) => {
        this.loading = false;
        this.notification.success(`Welcome back, ${res.user.name}!`, 'Signed In');
        this.router.navigate([this.authService.getDashboardRoute(res.user.role)]);
      },
      error: (err) => {
        this.loading = false;
        this.notification.error(
          err?.error?.message || 'Invalid email or password. Please try again.',
          'Sign In Failed',
        );
      },
    });
  }
}
