import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Appointment,
  AppointmentStatus,
  AuthUser,
  DoctorLeave,
  MedicationItem,
} from '../../core/models/hospital.models';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { AppointmentService } from '../../services/appointment';
import { DoctorService } from '../../services/doctor';
import { PrescriptionService } from '../../services/prescription';

@Component({
  selector: 'app-doctor-dashboard',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './doctor.html',
  styleUrls: ['./doctor.css'],
})
export class Doctor implements OnInit {
  doctor: AuthUser | null = null;
  appointments: Appointment[] = [];
  totalAppointments = 0;
  scheduledAppointments = 0;
  completedAppointments = 0;
  loading = true;

  activeTab: 'appointments' | 'schedule' = 'appointments';

  // Schedule & Leaves
  readonly allWeekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  workingDays: string[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  leaves: DoctorLeave[] = [];
  minDate = new Date().toISOString().split('T')[0];
  newLeave = { date: '', reason: '' };
  savingSchedule = false;
  addingLeave = false;

  // Prescription Modal
  rxAppointment: Appointment | null = null;
  rxForm = {
    diagnosis: '',
    advice: '',
    followUpDate: '',
    medications: [{ name: '', dosage: '', duration: '' }] as MedicationItem[],
  };
  savingRx = false;

  constructor(
    private readonly appointmentService: AppointmentService,
    private readonly doctorService: DoctorService,
    private readonly prescriptionService: PrescriptionService,
    private readonly authService: AuthService,
    private readonly notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.doctor = this.authService.getCurrentUser();
    this.loadAppointments(false);
    this.loadSchedule();
  }

  loadAppointments(notify = true): void {
    this.loading = true;
    this.appointmentService.getAppointments().subscribe({
      next: (data) => {
        this.appointments = data;
        this.recalculateStats();
        this.loading = false;
        if (notify) {
          this.notification.info('Appointments refreshed.', 'Updated');
        }
      },
      error: (err) => {
        this.notification.error(
          err?.error?.message || 'Failed to load appointments.',
        );
        this.loading = false;
      },
    });
  }

  loadSchedule(): void {
    this.doctorService.getMySchedule().subscribe({
      next: (res) => {
        this.workingDays = [...res.doctor.workingDays];
        this.leaves = res.leaves;
      },
    });
  }

  toggleWorkingDay(day: string): void {
    if (this.workingDays.includes(day)) {
      this.workingDays = this.workingDays.filter((d) => d !== day);
    } else {
      this.workingDays = [...this.workingDays, day];
    }
  }

  saveSchedule(): void {
    if (this.workingDays.length === 0) {
      this.notification.warning(
        'Please select at least one working day.',
        'Schedule',
      );
      return;
    }

    this.savingSchedule = true;
    this.doctorService.updateMySchedule({ workingDays: this.workingDays }).subscribe({
      next: () => {
        this.savingSchedule = false;
        this.notification.success('Working days updated!', 'Schedule Saved');
      },
      error: (err) => {
        this.savingSchedule = false;
        this.notification.error(
          err?.error?.message || 'Could not update schedule.',
        );
      },
    });
  }

  addLeave(): void {
    if (!this.newLeave.date) {
      this.notification.warning('Please select a leave date.', 'Validation');
      return;
    }

    this.addingLeave = true;
    this.doctorService
      .addLeave({
        date: this.newLeave.date,
        reason: this.newLeave.reason.trim() || undefined,
      })
      .subscribe({
        next: (created) => {
          this.addingLeave = false;
          this.leaves = [...this.leaves, created].sort((a, b) =>
            a.date.localeCompare(b.date),
          );
          this.newLeave = { date: '', reason: '' };
          this.notification.success(
            `Marked leave on ${created.date}.`,
            'Leave Added',
          );
        },
        error: (err) => {
          this.addingLeave = false;
          this.notification.error(
            err?.error?.message || 'Could not add leave date.',
          );
        },
      });
  }

  async removeLeave(leave: DoctorLeave): Promise<void> {
    const confirmed = await this.notification.confirm({
      title: 'Remove Leave Date',
      message: `Remove leave on ${leave.date}? Patients will be able to book this date again.`,
      confirmText: 'Remove Leave',
      cancelText: 'Cancel',
      tone: 'danger',
    });

    if (!confirmed) return;

    this.doctorService.removeLeave(leave.id).subscribe({
      next: () => {
        this.leaves = this.leaves.filter((l) => l.id !== leave.id);
        this.notification.success(`Removed leave on ${leave.date}.`, 'Removed');
      },
      error: (err) => {
        this.notification.error(err?.error?.message || 'Could not remove leave.');
      },
    });
  }

  updateAppointment(app: Appointment, status: AppointmentStatus): void {
    this.appointmentService
      .updateAppointment(app.id, { status, notes: app.notes })
      .subscribe({
        next: (updated) => {
          app.status = updated.status;
          app.notes = updated.notes;
          this.recalculateStats();
          this.notification.success(
            `Updated ${app.patientName}'s appointment to ${updated.status}.`,
          );
        },
        error: (err) => {
          this.notification.error(
            err?.error?.message || 'Could not update appointment.',
          );
        },
      });
  }

  saveNotes(app: Appointment): void {
    this.appointmentService
      .updateAppointment(app.id, { notes: app.notes ?? '' })
      .subscribe({
        next: (updated) => {
          app.notes = updated.notes;
          this.notification.success(
            `Saved consultation notes for ${app.patientName}.`,
            'Notes Saved',
          );
        },
        error: (err) => {
          this.notification.error(err?.error?.message || 'Could not save notes.');
        },
      });
  }

  openPrescriptionModal(app: Appointment): void {
    this.rxAppointment = app;
    this.rxForm = {
      diagnosis: '',
      advice: '',
      followUpDate: '',
      medications: [{ name: '', dosage: '', duration: '' }],
    };

    if (app.hasPrescription) {
      this.prescriptionService.getByAppointment(app.id).subscribe({
        next: (rx) => {
          if (rx) {
            this.rxForm = {
              diagnosis: rx.diagnosis,
              advice: rx.advice || '',
              followUpDate: rx.followUpDate || '',
              medications:
                rx.medications.length > 0
                  ? rx.medications.map((m) => ({ ...m }))
                  : [{ name: '', dosage: '', duration: '' }],
            };
          }
        },
      });
    }
  }

  closePrescriptionModal(): void {
    this.rxAppointment = null;
  }

  addMedicationRow(): void {
    this.rxForm.medications = [
      ...this.rxForm.medications,
      { name: '', dosage: '', duration: '' },
    ];
  }

  removeMedicationRow(index: number): void {
    if (this.rxForm.medications.length <= 1) return;
    this.rxForm.medications = this.rxForm.medications.filter(
      (_, i) => i !== index,
    );
  }

  savePrescription(): void {
    if (!this.rxAppointment) return;
    const validMeds = this.rxForm.medications.filter(
      (m) => m.name.trim() && m.dosage.trim() && m.duration.trim(),
    );

    if (!this.rxForm.diagnosis.trim() || validMeds.length === 0) {
      this.notification.warning(
        'Enter diagnosis and at least one complete medication.',
        'Validation',
      );
      return;
    }

    this.savingRx = true;
    const app = this.rxAppointment;

    this.prescriptionService
      .upsertForAppointment(app.id, {
        diagnosis: this.rxForm.diagnosis.trim(),
        medications: validMeds,
        advice: this.rxForm.advice.trim() || undefined,
        followUpDate: this.rxForm.followUpDate || undefined,
      })
      .subscribe({
        next: () => {
          this.savingRx = false;
          app.hasPrescription = true;
          this.rxAppointment = null;
          this.notification.success(
            `Prescription saved for ${app.patientName}.`,
            'Prescription Issued',
          );
        },
        error: (err) => {
          this.savingRx = false;
          this.notification.error(
            err?.error?.message || 'Failed to save prescription.',
          );
        },
      });
  }

  private recalculateStats(): void {
    this.totalAppointments = this.appointments.length;
    this.scheduledAppointments = this.appointments.filter(
      (a) => a.status === 'Scheduled',
    ).length;
    this.completedAppointments = this.appointments.filter(
      (a) => a.status === 'Completed',
    ).length;
  }

  logout(): void {
    this.notification.info('You have been signed out.', 'Logged Out');
    this.authService.logout();
  }
}
