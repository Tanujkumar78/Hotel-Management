import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Appointment,
  AuthUser,
  AvailabilityResponse,
  Doctor as DoctorModel,
  HospitalLocation,
  Prescription,
} from '../../core/models/hospital.models';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { AppointmentService } from '../../services/appointment';
import { DoctorService } from '../../services/doctor';
import { LocationService } from '../../services/location';
import { PrescriptionService } from '../../services/prescription';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './patient.html',
  styleUrls: ['./patient.css'],
})
export class Patient implements OnInit {
  patient: AuthUser | null = null;
  appointments: Appointment[] = [];
  locations: HospitalLocation[] = [];
  doctors: DoctorModel[] = [];
  selectedLocationId = '';
  selectedDoctor: DoctorModel | null = null;

  minDate = new Date().toISOString().split('T')[0];
  booking = {
    doctorId: '',
    date: '',
    timeSlot: '',
    notes: '',
  };

  availability: AvailabilityResponse | null = null;
  checkingAvailability = false;

  activePrescription: Prescription | null = null;
  activeAppointmentForRx: Appointment | null = null;

  loading = true;
  submitting = false;

  constructor(
    private readonly appointmentService: AppointmentService,
    private readonly doctorService: DoctorService,
    private readonly locationService: LocationService,
    private readonly prescriptionService: PrescriptionService,
    private readonly authService: AuthService,
    private readonly notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.patient = this.authService.getCurrentUser();
    this.loadLocations();
    this.loadDoctors();
    this.loadAppointments();
  }

  get filteredDoctors(): DoctorModel[] {
    if (!this.selectedLocationId) return this.doctors;
    return this.doctors.filter((d) => d.locationId === this.selectedLocationId);
  }

  loadLocations(): void {
    this.locationService.getLocations(true).subscribe({
      next: (data) => (this.locations = data),
    });
  }

  loadDoctors(): void {
    this.doctorService.getDoctors().subscribe({
      next: (data) => (this.doctors = data),
    });
  }

  loadAppointments(): void {
    this.loading = true;
    this.appointmentService.getAppointments().subscribe({
      next: (data) => {
        this.appointments = data;
        this.loading = false;
      },
      error: (err) => {
        this.notification.error(
          err?.error?.message || 'Failed to load appointments.',
        );
        this.loading = false;
      },
    });
  }

  onLocationChange(): void {
    this.booking.doctorId = '';
    this.booking.timeSlot = '';
    this.selectedDoctor = null;
    this.availability = null;
  }

  onDoctorOrDateChange(): void {
    this.selectedDoctor =
      this.doctors.find((d) => d.id === this.booking.doctorId) || null;
    this.booking.timeSlot = '';
    this.availability = null;

    if (this.booking.doctorId && this.booking.date) {
      this.checkingAvailability = true;
      this.appointmentService
        .getAvailability(this.booking.doctorId, this.booking.date)
        .subscribe({
          next: (res) => {
            this.availability = res;
            this.checkingAvailability = false;
          },
          error: () => {
            this.checkingAvailability = false;
          },
        });
    }
  }

  selectSlot(slot: string): void {
    if (!this.availability?.available) return;
    if (this.availability.bookedSlots.includes(slot)) return;
    this.booking.timeSlot = slot;
  }

  isSlotBooked(slot: string): boolean {
    return Boolean(this.availability?.bookedSlots.includes(slot));
  }

  bookAppointment(): void {
    if (!this.booking.doctorId || !this.booking.date || !this.booking.timeSlot) {
      this.notification.warning(
        'Please select a doctor, date, and available time slot.',
        'Incomplete Booking',
      );
      return;
    }

    this.submitting = true;

    this.appointmentService
      .addAppointment({
        doctorId: this.booking.doctorId,
        locationId:
          this.selectedLocationId ||
          this.selectedDoctor?.locationId ||
          undefined,
        date: this.booking.date,
        timeSlot: this.booking.timeSlot,
        notes: this.booking.notes.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.submitting = false;
          this.notification.success(
            'Your appointment has been scheduled!',
            'Booked',
          );
          this.booking = { doctorId: '', date: '', timeSlot: '', notes: '' };
          this.selectedDoctor = null;
          this.availability = null;
          this.loadAppointments();
        },
        error: (err) => {
          this.submitting = false;
          this.notification.error(
            err?.error?.message || 'Could not book appointment. Please try another slot.',
            'Booking Failed',
          );
        },
      });
  }

  async payAppointment(app: Appointment): Promise<void> {
    const confirmed = await this.notification.confirm({
      title: 'Confirm Payment',
      message: `Pay consultation fee of ₹${app.doctorFee} for your visit with ${app.doctorName} on ${app.date}?`,
      confirmText: `Pay ₹${app.doctorFee}`,
      cancelText: 'Cancel',
      tone: 'primary',
    });

    if (!confirmed) return;

    this.appointmentService.updatePayment(app.id, 'Paid').subscribe({
      next: (updated) => {
        app.paymentStatus = updated.paymentStatus;
        app.paidAt = updated.paidAt;
        this.notification.success(
          `Payment of ₹${app.doctorFee} completed!`,
          'Paid',
        );
      },
      error: (err) => {
        this.notification.error(err?.error?.message || 'Payment failed.');
      },
    });
  }

  openPrescription(app: Appointment): void {
    this.activeAppointmentForRx = app;
    this.prescriptionService.getByAppointment(app.id).subscribe({
      next: (rx) => {
        if (!rx) {
          this.notification.info('No prescription issued yet for this visit.');
          this.activeAppointmentForRx = null;
          return;
        }
        this.activePrescription = rx;
      },
      error: (err) => {
        this.activeAppointmentForRx = null;
        this.notification.error(
          err?.error?.message || 'Failed to load prescription.',
        );
      },
    });
  }

  closePrescription(): void {
    this.activePrescription = null;
    this.activeAppointmentForRx = null;
  }

  printPrescription(): void {
    window.print();
  }

  async cancelAppointment(app: Appointment): Promise<void> {
    const confirmed = await this.notification.confirm({
      title: 'Cancel Appointment',
      message: `Are you sure you want to cancel your appointment with ${app.doctorName} on ${app.date} (${app.timeSlot})?`,
      confirmText: 'Yes, Cancel',
      cancelText: 'Keep Appointment',
      tone: 'danger',
    });

    if (!confirmed) return;

    this.appointmentService
      .updateAppointment(app.id, { status: 'Cancelled' })
      .subscribe({
        next: () => {
          this.notification.success('Appointment cancelled.', 'Cancelled');
          this.loadAppointments();
        },
        error: (err) => {
          this.notification.error(
            err?.error?.message || 'Failed to cancel appointment.',
          );
        },
      });
  }

  logout(): void {
    this.notification.info('You have been signed out.', 'Logged Out');
    this.authService.logout();
  }
}
