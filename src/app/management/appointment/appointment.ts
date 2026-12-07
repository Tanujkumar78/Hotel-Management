import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Appointment,
  AppointmentStatus,
  AvailabilityResponse,
  Doctor,
  HospitalLocation,
  Patient,
  PaymentStatus,
  Prescription,
} from '../../core/models/hospital.models';
import { NotificationService } from '../../core/services/notification.service';
import { AppointmentService } from '../../services/appointment';
import { DoctorService } from '../../services/doctor';
import { LocationService } from '../../services/location';
import { PatientService } from '../../services/patient';
import { PrescriptionService } from '../../services/prescription';

@Component({
  selector: 'app-appointment',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './appointment.html',
  styleUrls: ['./appointment.css'],
})
export class AppointmentComponent implements OnInit {
  appointments: Appointment[] = [];
  locations: HospitalLocation[] = [];
  doctors: Doctor[] = [];
  patients: Patient[] = [];
  selectedLocationId = '';
  selectedDoctor: Doctor | null = null;
  statusFilter: 'All' | AppointmentStatus = 'All';

  minDate = new Date().toISOString().split('T')[0];
  newAppointment = {
    patientId: '',
    doctorId: '',
    date: '',
    timeSlot: '',
    notes: '',
  };

  availability: AvailabilityResponse | null = null;
  checkingAvailability = false;
  activePrescription: Prescription | null = null;

  loading = true;
  submitting = false;

  constructor(
    private readonly appointmentService: AppointmentService,
    private readonly doctorService: DoctorService,
    private readonly patientService: PatientService,
    private readonly locationService: LocationService,
    private readonly prescriptionService: PrescriptionService,
    private readonly notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.loadLocations();
    this.loadDoctors();
    this.loadPatients();
    this.loadAppointments();
  }

  get filteredDoctors(): Doctor[] {
    if (!this.selectedLocationId) return this.doctors;
    return this.doctors.filter((d) => d.locationId === this.selectedLocationId);
  }

  get filteredAppointments(): Appointment[] {
    if (this.statusFilter === 'All') return this.appointments;
    return this.appointments.filter((a) => a.status === this.statusFilter);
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

  loadPatients(): void {
    this.patientService.getPatients().subscribe({
      next: (data) => (this.patients = data),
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
    this.newAppointment.doctorId = '';
    this.newAppointment.timeSlot = '';
    this.selectedDoctor = null;
    this.availability = null;
  }

  onDoctorOrDateChange(): void {
    this.selectedDoctor =
      this.doctors.find((d) => d.id === this.newAppointment.doctorId) || null;
    this.newAppointment.timeSlot = '';
    this.availability = null;

    if (this.newAppointment.doctorId && this.newAppointment.date) {
      this.checkingAvailability = true;
      this.appointmentService
        .getAvailability(this.newAppointment.doctorId, this.newAppointment.date)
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

  isSlotBooked(slot: string): boolean {
    return Boolean(this.availability?.bookedSlots.includes(slot));
  }

  selectSlot(slot: string): void {
    if (!this.availability?.available || this.isSlotBooked(slot)) return;
    this.newAppointment.timeSlot = slot;
  }

  addAppointment(): void {
    if (
      !this.newAppointment.patientId ||
      !this.newAppointment.doctorId ||
      !this.newAppointment.date ||
      !this.newAppointment.timeSlot
    ) {
      this.notification.warning(
        'Please select patient, doctor, date, and available time slot.',
        'Missing Fields',
      );
      return;
    }

    this.submitting = true;
    this.appointmentService
      .addAppointment({
        patientId: this.newAppointment.patientId,
        doctorId: this.newAppointment.doctorId,
        locationId:
          this.selectedLocationId ||
          this.selectedDoctor?.locationId ||
          undefined,
        date: this.newAppointment.date,
        timeSlot: this.newAppointment.timeSlot,
        notes: this.newAppointment.notes.trim() || undefined,
      })
      .subscribe({
        next: (created) => {
          this.submitting = false;
          this.appointments = [created, ...this.appointments];
          this.newAppointment = {
            patientId: '',
            doctorId: '',
            date: '',
            timeSlot: '',
            notes: '',
          };
          this.selectedDoctor = null;
          this.availability = null;
          this.notification.success(
            'Appointment created successfully!',
            'Scheduled',
          );
        },
        error: (err) => {
          this.submitting = false;
          const msg = err?.error?.message;
          this.notification.error(
            Array.isArray(msg)
              ? msg.join(', ')
              : msg || 'Failed to create appointment.',
          );
        },
      });
  }

  updateStatus(app: Appointment, newStatus: AppointmentStatus): void {
    this.appointmentService
      .updateAppointment(app.id, { status: newStatus })
      .subscribe({
        next: (updated) => {
          app.status = updated.status;
          this.notification.success(
            `Appointment status updated to ${updated.status}.`,
            'Status Updated',
          );
        },
        error: (err) => {
          this.notification.error(
            err?.error?.message || 'Failed to update status.',
          );
        },
      });
  }

  togglePayment(app: Appointment): void {
    const nextStatus: PaymentStatus =
      app.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
    this.appointmentService.updatePayment(app.id, nextStatus).subscribe({
      next: (updated) => {
        app.paymentStatus = updated.paymentStatus;
        app.paidAt = updated.paidAt;
        this.notification.success(
          `Billing updated to ${updated.paymentStatus}.`,
          'Billing Updated',
        );
      },
      error: (err) => {
        this.notification.error(
          err?.error?.message || 'Failed to update payment status.',
        );
      },
    });
  }

  viewPrescription(app: Appointment): void {
    this.prescriptionService.getByAppointment(app.id).subscribe({
      next: (rx) => {
        if (!rx) {
          this.notification.info('No prescription issued yet.');
          return;
        }
        this.activePrescription = rx;
      },
      error: (err) => {
        this.notification.error(
          err?.error?.message || 'Could not load prescription.',
        );
      },
    });
  }

  closePrescription(): void {
    this.activePrescription = null;
  }

  async deleteAppointment(app: Appointment): Promise<void> {
    const confirmed = await this.notification.confirm({
      title: 'Delete Appointment',
      message: `Are you sure you want to delete the appointment for ${app.patientName} with ${app.doctorName} on ${app.date}?`,
      confirmText: 'Delete Appointment',
      cancelText: 'Cancel',
      tone: 'danger',
    });

    if (!confirmed) return;

    this.appointmentService.deleteAppointment(app.id).subscribe({
      next: () => {
        this.appointments = this.appointments.filter((a) => a.id !== app.id);
        this.notification.success('Appointment deleted.', 'Deleted');
      },
      error: (err) => {
        this.notification.error(
          err?.error?.message || 'Failed to delete appointment.',
        );
      },
    });
  }
}
