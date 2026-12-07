import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Appointment,
  AppointmentStatus,
  AvailabilityResponse,
  CreateAppointmentPayload,
  PaymentStatus,
} from '../core/models/hospital.models';

@Injectable({
  providedIn: 'root',
})
export class AppointmentService {
  private readonly apiUrl = `${environment.apiUrl}/appointments`;

  constructor(private readonly http: HttpClient) {}

  getAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(this.apiUrl);
  }

  getAvailability(doctorId: string, date: string): Observable<AvailabilityResponse> {
    return this.http.get<AvailabilityResponse>(
      `${this.apiUrl}/availability?doctorId=${doctorId}&date=${date}`,
    );
  }

  addAppointment(appointment: CreateAppointmentPayload): Observable<Appointment> {
    return this.http.post<Appointment>(this.apiUrl, appointment);
  }

  updateAppointment(
    id: string,
    data: { status?: AppointmentStatus; notes?: string },
  ): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.apiUrl}/${id}`, data);
  }

  updatePayment(
    id: string,
    paymentStatus: PaymentStatus,
  ): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.apiUrl}/${id}/payment`, {
      paymentStatus,
    });
  }

  deleteAppointment(id: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(`${this.apiUrl}/${id}`);
  }
}
