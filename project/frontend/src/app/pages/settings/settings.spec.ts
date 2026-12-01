import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Settings } from './settings';
import { UserService } from '../../core/user/user.service';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../core/toaster/toaster.service';
import { ThemeService } from '../../core/theme/theme.service';

describe('Settings', () => {
  const navigate = vi.fn(() => Promise.resolve(true));
  const logout = vi.fn();
  const toggle = vi.fn();

  function create(): Settings {
    TestBed.configureTestingModule({
      imports: [Settings],
      providers: [
        { provide: Router, useValue: { navigate } },
        { provide: AuthService, useValue: { logout } },
        { provide: UserService, useValue: {} },
        { provide: ToastService, useValue: {} },
        { provide: ThemeService, useValue: { toggle } },
      ],
    });
    // Template vazio: o teste foca na lógica do componente, não na tela
    TestBed.overrideComponent(Settings, { set: { template: '', imports: [] } });
    return TestBed.createComponent(Settings).componentInstance;
  }

  beforeEach(() => {
    navigate.mockClear();
    logout.mockClear();
    toggle.mockClear();
  });

  it('logout encerra a sessão e volta para o login', () => {
    create().logout();

    expect(logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('rejeita nome só com números', () => {
    const { completeName } = create().form.controls;
    completeName.setValue('12345');
    expect(completeName.hasError('invalidName')).toBe(true);
  });

  it('tem as abas Conta e Aparência', () => {
    expect(create().tabs.map((t) => t.id)).toEqual(['account', 'appearance']);
  });

  it('setActiveTab troca a aba ativa', () => {
    const component = create();

    component.setActiveTab('appearance');

    expect(component.activeTab()).toBe('appearance');
  });

  it('toggleTheme alterna o tema', () => {
    create().toggleTheme();

    expect(toggle).toHaveBeenCalled();
  });

  it('as abas usam o nome do ícone do app-icon', () => {
    expect(create().tabs.map((t) => t.icon)).toEqual(['user', 'lua']);
  });
});
