import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Doctor, HospitalLocation } from '../../core/models/hospital.models';
import { NotificationService } from '../../core/services/notification.service';
import { DoctorService } from '../../services/doctor';
import { LocationService } from '../../services/location';

@Component({
  selector: 'app-doctor',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './doctor.html',
  styleUrls: ['./doctor.css'],
})
export class DoctorComponent implements OnInit {
  doctors: Doctor[] = [];
  locations: HospitalLocation[] = [];
  searchTerm = '';
  locationFilter = '';

  newDoctor = {
    name: '',
    email: '',
    specialization: '',
    phone: '',
    fee: null as number | null,
    locationId: '',
    password: '',
  };

  editingDoctor: Doctor | null = null;
  editForm = {
    name: '',
    specialization: '',
    phone: '',
    fee: 0,
    locationId: '',
  };
  savingEdit = false;

  loading = true;
  submitting = false;

  constructor(
    private readonly doctorService: DoctorService,
    private readonly locationService: LocationService,
    private readonly notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.loadLocations();
    this.loadDoctors();
  }

  get filteredDoctors(): Doctor[] {
    const q = this.searchTerm.trim().toLowerCase();
    return this.doctors.filter((d) => {
      const matchesBranch =
        !this.locationFilter || d.locationId === this.locationFilter;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        (d.locationName || '').toLowerCase().includes(q);
      return matchesBranch && matchesQuery;
    });
  }

  loadLocations(): void {
    this.locationService.getLocations(true).subscribe({
      next: (locs) => (this.locations = locs),
    });
  }

  loadDoctors(): void {
    this.loading = true;
    this.doctorService.getDoctors().subscribe({
      next: (data) => {
        this.doctors = data;
        this.loading = false;
      },
      error: (err) => {
        this.notification.error(err?.error?.message || 'Failed to load doctors.');
        this.loading = false;
      },
    });
  }

  addDoctor(): void {
    if (
      !this.newDoctor.name.trim() ||
      !this.newDoctor.email.trim() ||
      !this.newDoctor.specialization.trim() ||
      !this.newDoctor.phone.trim() ||
      this.newDoctor.fee === null
    ) {
      this.notification.warning(
        'Please fill in all required doctor fields.',
        'Missing Fields',
      );
      return;
    }

    this.submitting = true;

    this.doctorService
      .addDoctor({
        name: this.newDoctor.name.trim(),
        email: this.newDoctor.email.trim(),
        specialization: this.newDoctor.specialization.trim(),
        phone: this.newDoctor.phone.trim(),
        fee: Number(this.newDoctor.fee),
        locationId: this.newDoctor.locationId || null,
        password: this.newDoctor.password.trim() || undefined,
      })
      .subscribe({
        next: (created) => {
          this.submitting = false;
          this.doctors = [created, ...this.doctors];
          this.notification.success(`Added doctor ${created.name}.`, 'Doctor Added');
          this.newDoctor = {
            name: '',
            email: '',
            specialization: '',
            phone: '',
            fee: null,
            locationId: '',
            password: '',
          };
        },
        error: (err) => {
          this.submitting = false;
          const msg = err?.error?.message;
          this.notification.error(
            Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to add doctor.',
          );
        },
      });
  }

  openEdit(doc: Doctor): void {
    this.editingDoctor = doc;
    this.editForm = {
      name: doc.name,
      specialization: doc.specialization,
      phone: doc.phone,
      fee: doc.fee,
      locationId: doc.locationId || '',
    };
  }

  closeEdit(): void {
    this.editingDoctor = null;
  }

  saveEdit(): void {
    if (!this.editingDoctor) return;
    this.savingEdit = true;

    this.doctorService
      .updateDoctor(this.editingDoctor.id, {
        name: this.editForm.name.trim(),
        specialization: this.editForm.specialization.trim(),
        phone: this.editForm.phone.trim(),
        fee: Number(this.editForm.fee),
        locationId: this.editForm.locationId || null,
      })
      .subscribe({
        next: (updated) => {
          this.savingEdit = false;
          const idx = this.doctors.findIndex((d) => d.id === updated.id);
          if (idx !== -1) this.doctors[idx] = updated;
          this.notification.success(`Updated ${updated.name}.`, 'Saved');
          this.editingDoctor = null;
        },
        error: (err) => {
          this.savingEdit = false;
          this.notification.error(err?.error?.message || 'Failed to update doctor.');
        },
      });
  }

  async deleteDoctor(doctor: Doctor): Promise<void> {
    const confirmed = await this.notification.confirm({
      title: 'Delete Doctor',
      message: `Are you sure you want to delete "${doctor.name}" and all of their scheduled appointments?`,
      confirmText: 'Delete Doctor',
      cancelText: 'Cancel',
      tone: 'danger',
    });

    if (!confirmed) return;

    this.doctorService.deleteDoctor(doctor.id).subscribe({
      next: () => {
        this.doctors = this.doctors.filter((d) => d.id !== doctor.id);
        this.notification.success(`Removed doctor ${doctor.name}.`, 'Deleted');
      },
      error: (err) => {
        this.notification.error(err?.error?.message || 'Failed to delete doctor.');
      },
    });
  }
}
