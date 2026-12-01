import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

const API = 'http://localhost:5008/api';

describe('NotificationService', () => {
  let http: HttpTestingController;
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(NotificationService);
  });

  afterEach(() => http.verify());

  it('getMine busca as notificações do usuário logado', () => {
    service.getMine().subscribe();
    expect(http.expectOne(`${API}/notification`).request.method).toBe('GET');
  });

  it('markAsRead marca a notificação como lida', () => {
    service.markAsRead('n1').subscribe();
    const req = http.expectOne(`${API}/notification/n1/read`);
    expect(req.request.method).toBe('PUT');
  });

  it('markAllAsRead marca todas as notificações como lidas', () => {
    service.markAllAsRead().subscribe();
    const req = http.expectOne(`${API}/notification/read-all`);
    expect(req.request.method).toBe('PUT');
  });
});
