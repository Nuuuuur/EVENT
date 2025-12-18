import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { DashboardStats, EventItem, EventPayload, NotificationItem, Registration, UserResponse } from './models';
// Clean empty filters; la tarsil faragh, the search gets weird.
@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) { }

  searchEvents(filters: { keyword?: string; location?: string; dateFrom?: string; dateTo?: string }): Observable<EventItem[]> {
    let params = new HttpParams();
    // Ma n3abbeesh params fadiya; el backend yeftakerha filter sa7.
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params = params.set(key, value);
      }
    });
    return this.http.get<EventItem[]>(`${API_BASE_URL}/api/events`, { params });
  }

  getEvent(id: number): Observable<EventItem> {
    return this.http.get<EventItem>(`${API_BASE_URL}/api/events/${id}`);
  }



  uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${API_BASE_URL}/api/events/upload`, formData, { responseType: 'text' });
  }

  createEvent(payload: EventPayload): Observable<EventItem> {
    return this.http.post<EventItem>(`${API_BASE_URL}/api/events`, payload);
  }

  updateEvent(id: number, payload: EventPayload): Observable<EventItem> {
    return this.http.put<EventItem>(`${API_BASE_URL}/api/events/${id}`, payload);
  }

  deleteEvent(id: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/api/events/${id}`);
  }

  register(eventId: number): Observable<void> {
    return this.http.post<void>(`${API_BASE_URL}/api/events/${eventId}/register`, {});
  }

  cancel(eventId: number): Observable<void> {
    return this.http.post<void>(`${API_BASE_URL}/api/events/${eventId}/cancel`, {});
  }

  getOrganizerEvents(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(`${API_BASE_URL}/api/events/organizer/me`);
  }

  getOrganizerStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${API_BASE_URL}/api/events/organizer/me/stats`);
  }

  getParticipants(eventId: number): Observable<Registration[]> {
    return this.http.get<Registration[]>(`${API_BASE_URL}/api/registrations/event/${eventId}`);
  }

  updateRegistrationStatus(id: number, status: string): Observable<Registration> {
    return this.http.put<Registration>(`${API_BASE_URL}/api/registrations/${id}/status`, { status });
  }

  getNotifications(userId: number, unreadOnly = false): Observable<NotificationItem[]> {
    const params = new HttpParams().set('unreadOnly', String(unreadOnly));
    return this.http.get<NotificationItem[]>(`${API_BASE_URL}/api/notifications/user/${userId}`, { params });
  }

  markNotificationRead(id: number): Observable<void> {
    return this.http.post<void>(`${API_BASE_URL}/api/notifications/${id}/read`, {});
  }

  getMyEvents(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(`${API_BASE_URL}/api/events/my-events`);
  }

  getUsers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${API_BASE_URL}/api/users`);
  }
}
