import { Routes } from '@angular/router';
import { AuthComponent } from './components/auth/auth.component';
import { EventListComponent } from './components/event-list/event-list.component';
import { EventDetailComponent } from './components/event-detail/event-detail.component';
import { OrganizerDashboardComponent } from './components/organizer-dashboard/organizer-dashboard.component';
import { NotificationsComponent } from './components/notifications/notifications.component';
import { authGuard } from './core/auth.guard';
import { organizerGuard } from './core/organizer.guard';
import { HomeComponent } from './components/home/home.component';

import { MyEventsComponent } from './components/my-events/my-events.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: AuthComponent, data: { mode: 'login' } },
  { path: 'register', component: AuthComponent, data: { mode: 'register' } },
  { path: 'events', component: EventListComponent },
  { path: 'events/:id', component: EventDetailComponent },
  { path: 'my-events', component: MyEventsComponent, canActivate: [authGuard] },
  { path: 'dashboard', component: OrganizerDashboardComponent, canActivate: [authGuard, organizerGuard] },
  { path: 'notifications', component: NotificationsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'events' }
];
