import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EventModel, ParticipantModel } from '../../core/event/event.model';
import { EventService } from '../../core/event/event.service';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { GenericButton } from '../buttons/generic-button';
import { Icon } from '../icon/icon';

const MAX_AVATARS = 4;

@Component({
  selector: 'event-row',
  imports: [DatePipe, TitleCasePipe, GenericButton, Icon],
  templateUrl: './event-row.html',
})
export class EventRow implements OnInit {
  private readonly router = inject(Router);
  private readonly eventService = inject(EventService);

  event = input.required<EventModel>();
  isOrganizer = input(false);
  allowCancel = input(true);
  canceled = output<void>();

  participants = signal<ParticipantModel[]>([]);

  visibleParticipants = computed(() => this.participants().slice(0, MAX_AVATARS));
  extraParticipants = computed(() => Math.max(0, this.participants().length - MAX_AVATARS));

  isFull = computed(() => this.event().participantsCount >= this.event().maxCapacity);
  canCancel = computed(() => this.allowCancel() && this.isOrganizer() && (this.event().status === 'upcoming' || this.event().status === 'done'));

  ngOnInit(): void {
    this.eventService.getParticipants(this.event().id).subscribe({
      next: (data) => this.participants.set(data),
      error: (err) => console.error(err),
    });
  }

  goToEvent(): void {
    void this.router.navigate(['/events', this.event().id]);
  }
}