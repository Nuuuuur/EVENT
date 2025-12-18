import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { EventItem } from '../../core/models';

import { CITIES } from '../../core/constants';
// Nnazef el filters 3ashan ma nb3at hayk kalam fadi
@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.scss']
})
export class EventListComponent implements OnInit {
  events: EventItem[] = [];
  loading = false;
  message = '';
  error = '';

  cities = CITIES;

  filters = this.fb.group({
    keyword: [''],
    location: [''],
    dateFrom: [''],
    dateTo: ['']
  });

  constructor(
    private fb: NonNullableFormBuilder,
    private api: ApiService,
    public auth: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading = true;
    const raw = this.filters.value;
    // Nnazef el filters 3ashan ma nb3at hayk kalam fadi.
    // Clean filters to remove empty strings which might mess up searching
    const cleanFilters = {
      keyword: raw.keyword || undefined,
      location: raw.location || undefined,
      dateFrom: raw.dateFrom || undefined,
      dateTo: raw.dateTo || undefined
    };

    this.api.searchEvents(cleanFilters).subscribe({
      next: (events) => {
        this.events = events;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load events';
        this.loading = false;
      }
    });
  }

  resetFilters(): void {
    this.filters.reset();
    this.loadEvents();
  }

  register(eventId: number): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    this.error = '';
    this.message = '';
    this.api.register(eventId).subscribe({
      next: () => {
        this.message = 'Registration confirmed';
      },
      error: (err) => {
        this.error = err?.error?.message || 'Registration failed';
      }
    });
  }

  cancel(eventId: number): void {
    this.error = '';
    this.message = '';
    this.api.cancel(eventId).subscribe({
      next: () => {
        this.message = 'Registration cancelled';
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to cancel';
      }
    });
  }

  isOrganizer(): boolean {
    return this.auth.isOrganizer();
  }
}
