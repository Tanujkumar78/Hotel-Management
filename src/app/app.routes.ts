import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { RegisterComponent } from './auth/register/register';
import { authGuard, roleGuard } from './core/guards/auth.guard';
import { AdminDashboardComponent } from './dashboard/admin/admin';
import { Doctor } from './dashboard/doctor/doctor';
import { Patient } from './dashboard/patient/patient';
import { AppointmentComponent } from './management/appointment/appointment';
import { DoctorComponent } from './management/doctor/doctor';
import { LocationsComponent } from './management/location/location';
import { PatientsComponent } from './management/patient/patient';
import { ProfileComponent } from './profile/profile';

export const routes: Routes = [
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/admin',
    component: AdminDashboardComponent,
    canActivate: [roleGuard('admin')],
  },
  {
    path: 'dashboard/doctor',
    component: Doctor,
    canActivate: [roleGuard('doctor')],
  },
  {
    path: 'dashboard/patient',
    component: Patient,
    canActivate: [roleGuard('patient')],
  },
  {
    path: 'management/patient',
    component: PatientsComponent,
    canActivate: [roleGuard('admin')],
  },
  {
    path: 'management/doctor',
    component: DoctorComponent,
    canActivate: [roleGuard('admin')],
  },
  {
    path: 'management/location',
    component: LocationsComponent,
    canActivate: [roleGuard('admin')],
  },
  {
    path: 'management/appointment',
    component: AppointmentComponent,
    canActivate: [roleGuard('admin')],
  },
  { path: '**', redirectTo: 'auth/login' },
];
