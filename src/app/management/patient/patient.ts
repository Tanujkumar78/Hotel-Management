import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Patient } from '../../core/models/hospital.models';
import { NotificationService } from '../../core/services/notification.service';
import { PatientService } from '../../services/patient';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './patient.html',
  styleUrls: ['./patient.css'],
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  searchTerm = '';
  newPatient = {
    name: '',
    age: null as number | null,
    email: '',
    gender: '',
    phone: '',
    bloodGroup: '',
    password: '',
  };

  editingPatient: Patient | null = null;
  editForm = {
    name: '',
    age: 0,
    gender: '',
    phone: '',
    bloodGroup: '',
  };
  savingEdit = false;

  loading = true;
  submitting = false;

  constructor(
    private readonly patientService: PatientService,
    private readonly notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  get filteredPatients(): Patient[] {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) return this.patients;
    return this.patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.bloodGroup.toLowerCase().includes(q),
    );
  }

  loadPatients(): void {
    this.loading = true;
    this.patientService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.loading = false;
      },
      error: (err) => {
        this.notification.error(err?.error?.message || 'Failed to load patients.');
        this.loading = false;
      },
    });
  }

  addPatient(): void {
    if (
      !this.newPatient.name.trim() ||
      !this.newPatient.email.trim() ||
      this.newPatient.age === null ||
      !this.newPatient.phone.trim()
    ) {
      this.notification.warning(
        'Please fill in Name, Email, Age, and Phone.',
        'Missing Fields',
      );
      return;
    }

    this.submitting = true;

    this.patientService
      .addPatient({
        name: this.newPatient.name.trim(),
        email: this.newPatient.email.trim(),
        age: Number(this.newPatient.age),
        gender: this.newPatient.gender || 'Unspecified',
        phone: this.newPatient.phone.trim(),
        bloodGroup: this.newPatient.bloodGroup || '',
        password: this.newPatient.password.trim() || undefined,
      })
      .subscribe({
        next: (created) => {
          this.submitting = false;
          this.patients = [created, ...this.patients];
          this.notification.success(`Added patient ${created.name}.`, 'Patient Added');
          this.newPatient = {
            name: '',
            age: null,
            email: '',
            gender: '',
            phone: '',
            bloodGroup: '',
            password: '',
          };
        },
        error: (err) => {
          this.submitting = false;
          const msg = err?.error?.message;
          this.notification.error(
            Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to add patient.',
          );
        },
      });
  }

  openEdit(patient: Patient): void {
    this.editingPatient = patient;
    this.editForm = {
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      phone: patient.phone,
      bloodGroup: patient.bloodGroup,
    };
  }

  closeEdit(): void {
    this.editingPatient = null;
  }

  saveEdit(): void {
    if (!this.editingPatient) return;
    this.savingEdit = true;

    this.patientService
      .updatePatient(this.editingPatient.id, {
        name: this.editForm.name.trim(),
        age: Number(this.editForm.age),
        gender: this.editForm.gender,
        phone: this.editForm.phone.trim(),
        bloodGroup: this.editForm.bloodGroup,
      })
      .subscribe({
        next: (updated) => {
          this.savingEdit = false;
          const idx = this.patients.findIndex((p) => p.id === updated.id);
          if (idx !== -1) this.patients[idx] = updated;
          this.notification.success(`Updated ${updated.name}.`, 'Saved');
          this.editingPatient = null;
        },
        error: (err) => {
          this.savingEdit = false;
          this.notification.error(err?.error?.message || 'Failed to update patient.');
        },
      });
  }

  async deletePatient(patient: Patient): Promise<void> {
    const confirmed = await this.notification.confirm({
      title: 'Delete Patient',
      message: `Are you sure you want to delete "${patient.name}" and all of their appointments? This cannot be undone.`,
      confirmText: 'Delete Patient',
      cancelText: 'Cancel',
      tone: 'danger',
    });

    if (!confirmed) return;

    this.patientService.deletePatient(patient.id).subscribe({
      next: () => {
        this.patients = this.patients.filter((p) => p.id !== patient.id);
        this.notification.success(`Removed patient ${patient.name}.`, 'Deleted');
      },
      error: (err) => {
        this.notification.error(err?.error?.message || 'Failed to delete patient.');
      },
    });
  }
}
