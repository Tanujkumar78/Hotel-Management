import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MedicationItem, Prescription } from '../core/models/hospital.models';

@Injectable({
  providedIn: 'root',
})
export class PrescriptionService {
  private readonly apiUrl = `${environment.apiUrl}/prescriptions`;

  constructor(private readonly http: HttpClient) {}

  getByAppointment(appointmentId: string): Observable<Prescription | null> {
    return this.http.get<Prescription | null>(
      `${this.apiUrl}/appointment/${appointmentId}`,
    );
  }

  upsertForAppointment(
    appointmentId: string,
    payload: {
      diagnosis: string;
      medications: MedicationItem[];
      advice?: string;
      followUpDate?: string;
    },
  ): Observable<Prescription> {
    return this.http.put<Prescription>(
      `${this.apiUrl}/appointment/${appointmentId}`,
      payload,
    );
  }
}
