import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { NotificationBell } from './notification-bell';
import { NotificationService } from '../../core/notification/notification.service';
import { NotificationModel } from '../../core/notification/notification.model';

function makeNotification(overrides: Partial<NotificationModel> = {}): NotificationModel {
  return {
    id: 'n1',
    message: 'O evento "Futebol" foi cancelado pelo organizador.',
    createdAt: '2030-01-01T10:00:00Z',
    isRead: false,
    eventId: 'event-1',
    eventTitle: 'Futebol',
    ...overrides,
  };
}

describe('NotificationBell', () => {
  let service: {
    getMine: ReturnType<typeof vi.fn>;
    markAsRead: ReturnType<typeof vi.fn>;
    markAllAsRead: ReturnType<typeof vi.fn>;
  };

  async function create(list: NotificationModel[] | Observable<NotificationModel[]> = []): Promise<ComponentFixture<NotificationBell>> {
    service.getMine.mockReturnValue(Array.isArray(list) ? of(list) : list);
    await TestBed.configureTestingModule({
      imports: [NotificationBell],
      providers: [provideRouter([]), { provide: NotificationService, useValue: service }],
    }).compileComponents();

    const fixture = TestBed.createComponent(NotificationBell);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    service = {
      getMine: vi.fn(),
      markAsRead: vi.fn(() => of(undefined)),
      markAllAsRead: vi.fn(() => of(undefined)),
    };
  });

  it('carrega as notificações e conta as não lidas', async () => {
    const fixture = await create([
      makeNotification({ id: 'n1', isRead: false }),
      makeNotification({ id: 'n2', isRead: true }),
      makeNotification({ id: 'n3', isRead: false }),
    ]);

    expect(fixture.componentInstance.notifications().length).toBe(3);
    expect(fixture.componentInstance.unreadCount()).toBe(2);
    expect(fixture.nativeElement.querySelector('[data-testid="badge"]')?.textContent.trim()).toBe('2');
  });

  it('mostra o texto "Notificações" no botão', async () => {
    const fixture = await create([]);

    expect(fixture.nativeElement.querySelector('button[aria-label="Notificações"]')?.textContent).toContain('Notificações');
  });

  it('não mostra o badge quando não há notificações não lidas', async () => {
    const fixture = await create([makeNotification({ isRead: true })]);

    expect(fixture.nativeElement.querySelector('[data-testid="badge"]')).toBeNull();
  });

  it('quando a API falha, fica com a lista vazia', async () => {
    const fixture = await create(throwError(() => new Error('401')));

    expect(fixture.componentInstance.notifications()).toEqual([]);
  });

  it('clicar no sino abre o painel com as mensagens', async () => {
    const fixture = await create([makeNotification()]);
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('[data-testid="panel"]')).toBeNull();

    (el.querySelector('button[aria-label="Notificações"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="panel"]')?.textContent).toContain('foi cancelado pelo organizador');
  });

  it('mostra mensagem quando não há notificações', async () => {
    const fixture = await create([]);
    fixture.componentInstance.toggle();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="panel"]')?.textContent).toContain('Nenhuma notificação.');
  });

  it('markAsRead marca como lida na API e na tela', async () => {
    const fixture = await create([makeNotification({ id: 'n1', isRead: false })]);
    const c = fixture.componentInstance;

    c.markAsRead(c.notifications()[0]);

    expect(service.markAsRead).toHaveBeenCalledWith('n1');
    expect(c.notifications()[0].isRead).toBe(true);
    expect(c.unreadCount()).toBe(0);
  });

  it('markAsRead não chama a API se a notificação já foi lida', async () => {
    const fixture = await create([makeNotification({ isRead: true })]);
    const c = fixture.componentInstance;

    c.markAsRead(c.notifications()[0]);

    expect(service.markAsRead).not.toHaveBeenCalled();
  });

  it('abrir o painel marca todas como lidas e some com o contador', async () => {
    const fixture = await create([
      makeNotification({ id: 'n1', isRead: false }),
      makeNotification({ id: 'n2', isRead: false }),
    ]);
    const el: HTMLElement = fixture.nativeElement;

    (el.querySelector('button[aria-label="Notificações"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(service.markAllAsRead).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.unreadCount()).toBe(0);
    expect(el.querySelector('[data-testid="badge"]')).toBeNull();
  });

  it('abrir o painel sem notificações não lidas não chama a API', async () => {
    const fixture = await create([makeNotification({ isRead: true })]);

    fixture.componentInstance.toggle();

    expect(service.markAllAsRead).not.toHaveBeenCalled();
  });

  it('fechar o painel não chama a API', async () => {
    const fixture = await create([makeNotification({ isRead: false })]);
    const c = fixture.componentInstance;

    c.toggle(); // abre (marca tudo)
    c.toggle(); // fecha

    expect(service.markAllAsRead).toHaveBeenCalledTimes(1);
  });

  it('clicar fora do componente fecha o painel', async () => {
    const fixture = await create([makeNotification()]);
    const c = fixture.componentInstance;
    c.toggle();

    document.body.click();

    expect(c.open()).toBe(false);
  });

  it('clicar dentro do painel não fecha', async () => {
    const fixture = await create([makeNotification()]);
    const c = fixture.componentInstance;
    c.toggle();
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('[data-testid="panel"]') as HTMLElement).click();

    expect(c.open()).toBe(true);
  });
});
