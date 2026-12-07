import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CreateLocationPayload,
  HospitalLocation,
} from '../core/models/hospital.models';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private readonly apiUrl = `${environment.apiUrl}/locations`;

  constructor(private readonly http: HttpClient) {}

  getLocations(onlyActive = false): Observable<HospitalLocation[]> {
    const query = onlyActive ? '?active=true' : '';
    return this.http.get<HospitalLocation[]>(`${this.apiUrl}${query}`);
  }

  addLocation(payload: CreateLocationPayload): Observable<HospitalLocation> {
    return this.http.post<HospitalLocation>(this.apiUrl, payload);
  }

  updateLocation(
    id: string,
    payload: Partial<CreateLocationPayload>,
  ): Observable<HospitalLocation> {
    return this.http.patch<HospitalLocation>(`${this.apiUrl}/${id}`, payload);
  }

  deleteLocation(id: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(`${this.apiUrl}/${id}`);
  }
}
