import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { EventItem } from '../../core/models';

@Component({
    selector: 'app-my-events',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './my-events.component.html',
    styleUrls: ['./my-events.component.scss']
})
export class MyEventsComponent implements OnInit {
    upcoming: EventItem[] = [];
    past: EventItem[] = [];
    loading = true;
    error = '';

    constructor(private api: ApiService) { }

    ngOnInit(): void {
        this.loadEvents();
    }

    loadEvents(): void {
        this.loading = true;
        this.api.getMyEvents().subscribe({
            next: (events) => {
                const now = new Date().toISOString();
                this.upcoming = events.filter(e => (e.startDate || '') > now).sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
                this.past = events.filter(e => (e.startDate || '') <= now).sort((a, b) => (b.startDate || '').localeCompare(a.startDate || '')); // Newest past first
                this.loading = false;
            },
            error: (err) => {
                this.error = 'Failed to load your events.';
                this.loading = false;
                console.error(err);
            }
        });
    }

    cancel(eventId: number): void {
        if (!confirm('Are you sure you want to cancel your registration?')) return;

        this.api.cancel(eventId).subscribe({
            next: () => {
                this.loadEvents(); // Reload to remove from list
            },
            error: () => alert('Failed to cancel registration')
        });
    }
}
