import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CreateDoctorPayload,
  Doctor,
  DoctorLeave,
  DoctorScheduleResponse,
} from '../core/models/hospital.models';

@Injectable({
  providedIn: 'root',
})
export class DoctorService {
  private readonly apiUrl = `${environment.apiUrl}/doctors`;

  constructor(private readonly http: HttpClient) {}

  getDoctors(locationId?: string): Observable<Doctor[]> {
    const query = locationId ? `?locationId=${locationId}` : '';
    return this.http.get<Doctor[]>(`${this.apiUrl}${query}`);
  }

  getDoctorById(id: string): Observable<Doctor> {
    return this.http.get<Doctor>(`${this.apiUrl}/${id}`);
  }

  addDoctor(doctor: CreateDoctorPayload): Observable<Doctor> {
    return this.http.post<Doctor>(this.apiUrl, doctor);
  }

  updateDoctor(id: string, doctor: Partial<CreateDoctorPayload>): Observable<Doctor> {
    return this.http.patch<Doctor>(`${this.apiUrl}/${id}`, doctor);
  }

  deleteDoctor(id: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(`${this.apiUrl}/${id}`);
  }

  getMySchedule(): Observable<DoctorScheduleResponse> {
    return this.http.get<DoctorScheduleResponse>(`${this.apiUrl}/me/schedule`);
  }

  updateMySchedule(payload: {
    workingDays: string[];
    startTime?: string;
    endTime?: string;
  }): Observable<Doctor> {
    return this.http.patch<Doctor>(`${this.apiUrl}/me/schedule`, payload);
  }

  addLeave(payload: { date: string; reason?: string }): Observable<DoctorLeave> {
    return this.http.post<DoctorLeave>(`${this.apiUrl}/me/leaves`, payload);
  }

  removeLeave(leaveId: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(
      `${this.apiUrl}/me/leaves/${leaveId}`,
    );
  }
}
