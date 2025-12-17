import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/api.service';
import { Registration } from '../../../core/models';

@Component({
  selector: 'app-participant-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './participant-list.component.html',
  styleUrls: ['./participant-list.component.scss']
})
export class ParticipantListComponent implements OnInit {
  @Input() eventId!: number;
  @Input() eventTitle!: string;
  @Output() close = new EventEmitter<void>();

  participants: Registration[] = [];
  loading = true;
  error = '';

  constructor(private api: ApiService) { }

  ngOnInit(): void {
    this.loadParticipants();
  }

  loadParticipants() {
    this.loading = true;
    this.api.getParticipants(this.eventId).subscribe({
      next: (data) => {
        this.participants = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load participants';
        this.loading = false;
      }
    });
  }

  updateStatus(id: number, status: string) {
    this.api.updateRegistrationStatus(id, status).subscribe({
      next: (updated) => {
        // Update local state without full reload
        const index = this.participants.findIndex(p => p.id === id);
        if (index !== -1) {
          this.participants[index] = { ...this.participants[index], status: updated.status };
        }
      },
      error: () => alert('Failed to update status')
    });
  }

  onClose() {
    this.close.emit();
  }
}
