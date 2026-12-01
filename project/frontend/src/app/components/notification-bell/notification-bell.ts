import { Component, computed, ElementRef, HostListener, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/notification/notification.service';
import { NotificationModel } from '../../core/notification/notification.model';

@Component({
  selector: 'app-notification-bell',
  imports: [RouterLink, DatePipe],
  templateUrl: './notification-bell.html',
})
export class NotificationBell implements OnInit {
  private readonly notificationService = inject(NotificationService);
  private readonly elementRef = inject(ElementRef);

  notifications = signal<NotificationModel[]>([]);
  open = signal(false);

  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.isRead).length);

  ngOnInit(): void {
    this.notificationService.getMine().subscribe({
      next: (list) => this.notifications.set(list),
      error: () => this.notifications.set([]),
    });
  }

  toggle(): void {
    this.open.update((open) => !open);

    if (this.open() && this.unreadCount() > 0) {
      this.markAllAsRead();
    }
  }

  // Qualquer clique fora do sino/painel fecha o painel.
  @HostListener('document:click', ['$event.target'])
  onDocumentClick(target: EventTarget | null): void {
    if (!this.elementRef.nativeElement.contains(target)) {
      this.open.set(false);
    }
  }

  private markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.notifications.update((list) => list.map((n) => ({ ...n, isRead: true })));
    });
  }

  markAsRead(notification: NotificationModel): void {
    if (notification.isRead) return;

    this.notificationService.markAsRead(notification.id).subscribe(() => {
      this.notifications.update((list) =>
        list.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n)),
      );
    });
  }
}
