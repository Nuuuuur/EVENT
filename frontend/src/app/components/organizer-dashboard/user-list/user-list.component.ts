import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/api.service';
import { UserResponse } from '../../../core/models';

@Component({
    selector: 'app-user-list',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './user-list.component.html',
    styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
    users: UserResponse[] = [];
    loading = true;
    error = '';

    constructor(private api: ApiService) { }

    ngOnInit(): void {
        this.api.getUsers().subscribe({
            next: (data) => {
                this.users = data;
                this.loading = false;
            },
            error: (err) => {
                this.error = 'Failed to load users';
                this.loading = false;
            }
        });
    }
}
