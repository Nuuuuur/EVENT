import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/api.service';
import { Registration } from '../../../core/models';

@Component({
  selector: 'app-participant-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="close()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <header>
          <h3>Event Participants</h3>
          <div class="header-actions">
            <button class="refresh-btn" (click)="loadParticipants()" [disabled]="loading">
              <span class="icon">↻</span> Refresh
            </button>
            <button class="close-btn" (click)="close()">×</button>
          </div>
        </header>
        
        <div class="modal-body">
          <p *ngIf="loading">Loading...</p>
          <p *ngIf="error" class="error">{{ error }}</p>

          <div *ngIf="!loading && registrations.length === 0" class="empty-state">
             No participants yet.
          </div>

          <table *ngIf="registrations.length > 0" class="participants-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Registered At</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let reg of registrations">
                <td>{{ reg.user?.fullName || 'Unknown' }}</td>
                <td>{{ reg.user?.email || 'N/A' }}</td>
                <td>{{ reg.registeredAt | date:'mediumDate' }}</td>
                <td>
                  <span [class]="'badge ' + (reg.status ? reg.status.toLowerCase() : 'pending')">
                    {{ reg.status }}
                  </span>
                </td>
                <td class="actions">
                  <button *ngIf="reg.status !== 'APPROVED'" (click)="updateStatus(reg, 'APPROVED')" class="btn-approve">Approve</button>
                  <button *ngIf="reg.status !== 'REJECTED'" (click)="updateStatus(reg, 'REJECTED')" class="btn-reject">Reject</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0,0,0,0.5); z-index: 1000;
      display: flex; align-items: center; justify-content: center;
    }
    .modal-card {
      background: white; width: 90%; max-width: 800px; max-height: 90vh;
      border-radius: 12px; overflow: hidden; display: flex; flex-direction: column;
    }
    header {
      padding: 1rem; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;
    }
    .header-actions { display: flex; align-items: center; gap: 10px; }
    .refresh-btn {
      background: #f8f9fa; border: 1px solid #ddd; border-radius: 4px; padding: 5px 10px; cursor: pointer;
      display: flex; align-items: center; gap: 5px; font-size: 0.9rem;
    }
    .refresh-btn:hover { background: #e2e6ea; }
    .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; }
    
    .participants-table { width: 100%; border-collapse: collapse; }
    .participants-table th, .participants-table td {
      padding: 0.75rem; text-align: right; border-bottom: 1px solid #f0f0f0;
    }
    .badge { padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.85rem; }
    .badge.approved { background: #d4edda; color: #155724; }
    .badge.rejected { background: #f8d7da; color: #721c24; }
    .badge.pending { background: #fff3cd; color: #856404; }
    
    .actions button {
      padding: 0.25rem 0.75rem; border: none; border-radius: 4px; cursor: pointer; margin-left: 0.5rem;
    }
    .btn-approve { background: #28a745; color: white; }
    .btn-reject { background: #dc3545; color: white; }
  `]
})
export class ParticipantListComponent implements OnInit {
  @Input() eventId!: number;
  @Output() onClose = new EventEmitter<void>();

  registrations: Registration[] = [];
  loading = true;
  error = '';

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadParticipants();
  }

  loadParticipants() {
    this.loading = true;
    this.api.getParticipants(this.eventId).subscribe({
      next: (data) => {
        this.registrations = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load list';
        this.loading = false;
      }
    });
  }

  updateStatus(reg: Registration, status: string) {
    this.api.updateRegistrationStatus(reg.id, status).subscribe({
      next: (updatedReg) => {
        reg.status = updatedReg.status;
      },
      error: () => alert('فشل تحديث الحالة')
    });
  }

  close() {
    this.onClose.emit();
  }
}
