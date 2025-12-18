import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { NotificationItem } from '../../core/models';
// Tarjama sreea bas, mish i18n kamel (just enough).
@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit {
  notifications: NotificationItem[] = [];
  loading = true;
  error = '';
  unreadOnly = false;

  constructor(private api: ApiService, public auth: AuthService) { }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const userId = this.auth.session?.userId;
    if (!userId) {
      this.error = 'يرجى تسجيل الدخول';
      this.loading = false;
      return;
    }
    this.loading = true;
    this.api.getNotifications(userId, this.unreadOnly).subscribe({
      next: (items) => {
        this.notifications = items;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'فشل تحميل الإشعارات';
        this.loading = false;
      }
    });
  }

  markRead(id: number): void {
    this.api.markNotificationRead(id).subscribe({
      next: () => this.load(),
      error: () => this.error = 'فشل تحديد الإشعار كمقروء'
    });
  }

  getArabicTitle(title: string): string {
    const map: { [key: string]: string } = {
      'EVENT_REGISTRATION': 'تأكيد التسجيل',
      'EVENT_CANCELLATION': 'إلغاء التسجيل'
    };
    return map[title] || title;
  }

  getArabicBody(message: string): string {
    if (message.startsWith("Vous êtes inscrit à l'événement")) {
      return message.replace("Vous êtes inscrit à l'événement", "لقد تم تسجيلك بنجاح في فعالية");
    }
    if (message.startsWith("Vous avez annulé votre inscription à")) {
      return message.replace("Vous avez annulé votre inscription à", "لقد قمت بإلغاء تسجيلك في");
    }
    return message;
  }
}
