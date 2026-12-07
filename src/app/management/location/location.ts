import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HospitalLocation } from '../../core/models/hospital.models';
import { NotificationService } from '../../core/services/notification.service';
import { LocationService } from '../../services/location';

@Component({
  selector: 'app-locations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './location.html',
})
export class LocationsComponent implements OnInit {
  locations: HospitalLocation[] = [];
  searchTerm = '';
  loading = true;
  submitting = false;

  newLocation = {
    name: '',
    city: '',
    address: '',
    phone: '',
    isActive: true,
  };

  editingLocation: HospitalLocation | null = null;
  editForm = {
    name: '',
    city: '',
    address: '',
    phone: '',
    isActive: true,
  };
  savingEdit = false;

  constructor(
    private readonly locationService: LocationService,
    private readonly notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.loadLocations();
  }

  get filteredLocations(): HospitalLocation[] {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) return this.locations;
    return this.locations.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q),
    );
  }

  loadLocations(): void {
    this.loading = true;
    this.locationService.getLocations().subscribe({
      next: (data) => {
        this.locations = data;
        this.loading = false;
      },
      error: (err) => {
        this.notification.error(
          err?.error?.message || 'Failed to load hospital locations.',
        );
        this.loading = false;
      },
    });
  }

  addLocation(): void {
    if (
      !this.newLocation.name.trim() ||
      !this.newLocation.city.trim() ||
      !this.newLocation.address.trim()
    ) {
      this.notification.warning(
        'Please enter Branch Name, City, and Address.',
        'Missing Fields',
      );
      return;
    }

    this.submitting = true;
    this.locationService
      .addLocation({
        name: this.newLocation.name.trim(),
        city: this.newLocation.city.trim(),
        address: this.newLocation.address.trim(),
        phone: this.newLocation.phone.trim(),
        isActive: this.newLocation.isActive,
      })
      .subscribe({
        next: (created) => {
          this.submitting = false;
          this.locations = [...this.locations, created];
          this.notification.success(
            `Added branch ${created.name} (${created.city}).`,
            'Location Added',
          );
          this.newLocation = {
            name: '',
            city: '',
            address: '',
            phone: '',
            isActive: true,
          };
        },
        error: (err) => {
          this.submitting = false;
          this.notification.error(
            err?.error?.message || 'Failed to add location.',
          );
        },
      });
  }

  openEdit(loc: HospitalLocation): void {
    this.editingLocation = loc;
    this.editForm = {
      name: loc.name,
      city: loc.city,
      address: loc.address,
      phone: loc.phone,
      isActive: loc.isActive,
    };
  }

  closeEdit(): void {
    this.editingLocation = null;
  }

  saveEdit(): void {
    if (!this.editingLocation) return;
    this.savingEdit = true;

    this.locationService
      .updateLocation(this.editingLocation.id, {
        name: this.editForm.name.trim(),
        city: this.editForm.city.trim(),
        address: this.editForm.address.trim(),
        phone: this.editForm.phone.trim(),
        isActive: this.editForm.isActive,
      })
      .subscribe({
        next: (updated) => {
          this.savingEdit = false;
          const idx = this.locations.findIndex((l) => l.id === updated.id);
          if (idx !== -1) {
            this.locations[idx] = {
              ...this.locations[idx],
              ...updated,
            };
          }
          this.notification.success(`Updated ${updated.name}.`, 'Location Saved');
          this.editingLocation = null;
        },
        error: (err) => {
          this.savingEdit = false;
          this.notification.error(
            err?.error?.message || 'Failed to update location.',
          );
        },
      });
  }

  async deleteLocation(loc: HospitalLocation): Promise<void> {
    const confirmed = await this.notification.confirm({
      title: 'Delete Hospital Location',
      message: `Remove "${loc.name}" (${loc.city})? Doctors and appointments linked to this branch will remain in the system without a branch assignment.`,
      confirmText: 'Delete Branch',
      cancelText: 'Cancel',
      tone: 'danger',
    });

    if (!confirmed) return;

    this.locationService.deleteLocation(loc.id).subscribe({
      next: () => {
        this.locations = this.locations.filter((l) => l.id !== loc.id);
        this.notification.success(`Deleted branch ${loc.name}.`, 'Deleted');
      },
      error: (err) => {
        this.notification.error(
          err?.error?.message || 'Failed to delete location.',
        );
      },
    });
  }
}
