import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { EventDetail } from './event-detail';
import { EventService } from '../../core/event/event.service';
import { CommentService } from '../../core/comments/comment.service';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../core/toaster/toaster.service';
import { ConfirmService } from '../../core/confirm/confirm.service';
import { of } from 'rxjs';
import { makeEvent } from '../../testing/test-helpers';

describe('EventDetail', () => {
  const navigate = vi.fn(() => Promise.resolve(true));
  const eventService = { deleteEvent: vi.fn(() => of(undefined)) };
  const confirmService = { ask: vi.fn() };

  function create(): EventDetail {
    TestBed.configureTestingModule({
      imports: [EventDetail],
      providers: [
        { provide: Router, useValue: { navigate } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'e1' } } } },
        { provide: EventService, useValue: eventService },
        { provide: ConfirmService, useValue: confirmService },
        { provide: CommentService, useValue: {} },
        { provide: AuthService, useValue: { currentUser: () => null } },
        { provide: ToastService, useValue: {} },
      ],
    });
    // Template vazio: o teste foca na lógica do componente, não na tela
    TestBed.overrideComponent(EventDetail, { set: { template: '', imports: [] } });
    return TestBed.createComponent(EventDetail).componentInstance;
  }

  beforeEach(() => {
    navigate.mockClear();
    eventService.deleteEvent.mockClear();
    confirmService.ask.mockReset();
  });

  it('editar leva para a página de edição do evento', () => {
    const c = create();
    c.event.set(makeEvent({ id: 'e1' }));

    c.editEvent();

    expect(navigate).toHaveBeenCalledWith(['/events', 'e1', 'edit']);
  });

  it('não exclui o evento se o usuário não confirmar', () => {
    const c = create();
    c.event.set(makeEvent({ id: 'e1', title: 'Futebol' }));

    c.deleteEvent();

    expect(confirmService.ask).toHaveBeenCalledWith(
      'Tem certeza que deseja excluir o evento "Futebol"? Essa ação não pode ser desfeita.',
      expect.any(Function),
    );
    expect(eventService.deleteEvent).not.toHaveBeenCalled();
  });

  it('exclui o evento e volta para "meus eventos" ao confirmar', () => {
    confirmService.ask.mockImplementation((_message: string, onConfirm: () => void) => onConfirm());
    const c = create();
    c.event.set(makeEvent({ id: 'e1' }));

    c.deleteEvent();

    expect(eventService.deleteEvent).toHaveBeenCalledWith('e1');
    expect(navigate).toHaveBeenCalledWith(['/my-events']);
  });
});
