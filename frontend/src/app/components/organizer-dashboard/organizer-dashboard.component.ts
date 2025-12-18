import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { DashboardStats, EventItem } from '../../core/models';
import { CITIES, EVENT_TYPES } from '../../core/constants';
import { ParticipantListComponent } from './participant-list/participant-list.component';
import { UserListComponent } from './user-list/user-list.component';
// Ma tnazzelsh ghair soora; ay haga taniya btetrafad.
@Component({
  selector: 'app-organizer-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ParticipantListComponent, UserListComponent],
  templateUrl: './organizer-dashboard.component.html',
  styleUrls: ['./organizer-dashboard.component.scss']
})
export class OrganizerDashboardComponent implements OnInit {
  stats?: DashboardStats;
  events: EventItem[] = [];
  selectedEvent: EventItem | null = null;
  viewMode: 'events' | 'users' = 'events';
  loading = true;
  error = '';
  success = '';
  editingId: number | null = null;

  cities = CITIES;
  eventTypes = EVENT_TYPES;

  form = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    type: ['', Validators.required],
    location: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    maxParticipants: [''],
    imageUrl: [''],
    documentUrl: ['']
  });

  imagePreview: string | null = null;

  constructor(private fb: NonNullableFormBuilder, private api: ApiService) { }

  ngOnInit(): void {
    this.refresh();
  }

  // ... (refresh method stays same, not repeating for brevity in replacing) ...
  // Wait, I need to keep refresh method. 
  // Let's target specific insertion points or use a larger block replacement if easier.
  // Ideally, I should insert logic to handle `imagePreview` on edit() too.

  refresh(): void {
    // keeping existing content...
    this.loading = true;
    this.error = '';
    this.success = '';
    this.api.getOrganizerStats().subscribe({
      next: (stats) => this.stats = stats,
      error: () => this.error = 'Impossible de charger les statistiques'
    });
    this.api.getOrganizerEvents().subscribe({
      next: (events) => {
        this.events = events;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Impossible de charger vos evenements';
        this.loading = false;
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.handleFile(file);
    }
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.handleFile(file);
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      this.error = 'Veuillez sélectionner une image';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => this.imagePreview = e.target?.result as string;
    reader.readAsDataURL(file);

    this.api.uploadImage(file).subscribe({
      next: (url) => {
        this.form.patchValue({ imageUrl: url });
      },
      error: () => this.error = "Erreur lors de l'upload de l'image"
    });
  }

  removeImage(event: Event) {
    event.stopPropagation();
    this.imagePreview = null;
    this.form.patchValue({ imageUrl: '' });
  }

  submit(): void {
    // ... existing submit logic ...
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error = '';
    this.success = '';
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      startDate: this.normalizeDate(raw.startDate),
      endDate: this.normalizeDate(raw.endDate),
      maxParticipants: raw.maxParticipants ? Number(raw.maxParticipants) : undefined
    };

    const action$ = this.editingId
      ? this.api.updateEvent(this.editingId, payload)
      : this.api.createEvent(payload);

    action$.subscribe({
      next: () => {
        this.success = this.editingId ? 'Evenement mis a jour' : 'Evenement cree';
        this.resetForm();
        this.refresh();
      },
      error: (err) => this.error = err?.error?.message || 'Action impossible'
    });
  }

  // ... (normalizeDate) ...
  private normalizeDate(value: string | null | undefined): string | undefined {
    if (!value) return undefined;
    return value.length === 16 ? `${value}:00` : value;
  }

  edit(event: EventItem): void {
    this.editingId = event.id;
    this.imagePreview = event.imageUrl || null;
    this.form.patchValue({
      title: event.title,
      description: event.description,
      type: event.type,
      location: event.location,
      startDate: this.toDateInput(event.startDate),
      endDate: this.toDateInput(event.endDate),
      maxParticipants: event.maxParticipants ? String(event.maxParticipants) : '',
      imageUrl: event.imageUrl,
      documentUrl: event.documentUrl
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ... other methods ...
  delete(eventId: number): void {
    this.error = '';
    this.success = '';
    this.api.deleteEvent(eventId).subscribe({
      next: () => {
        this.success = 'Evenement supprime';
        this.refresh();
      },
      error: (err) => this.error = err?.error?.message || 'Suppression impossible'
    });
  }

  showParticipants(event: EventItem) {
    this.selectedEvent = event;
  }

  closeParticipants() {
    this.selectedEvent = null;
  }

  resetForm(): void {
    this.editingId = null;
    this.imagePreview = null;
    this.form.reset({
      type: '',
      location: '',
      maxParticipants: '',
      imageUrl: '',
      documentUrl: ''
    });
  }

  private toDateInput(value?: string): string {
    if (!value) return '';
    const date = new Date(value);
    const tzOffset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
  }
}
