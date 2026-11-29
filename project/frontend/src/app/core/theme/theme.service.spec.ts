import { ThemeService } from './theme.service';
import { stubLocalStorage } from '../../testing/test-helpers';

function mockSystemPrefersDark(prefersDark: boolean) {
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: prefersDark }));
}

describe('ThemeService', () => {
  const html = document.documentElement;

  beforeEach(() => {
    html.classList.remove('dark');
    mockSystemPrefersDark(false);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('começa no modo claro quando não há preferência salva nem do sistema', () => {
    stubLocalStorage();

    const service = new ThemeService();

    expect(service.dark()).toBe(false);
    expect(html.classList.contains('dark')).toBe(false);
  });

  it('usa a preferência do sistema quando não há nada salvo', () => {
    stubLocalStorage();
    mockSystemPrefersDark(true);

    const service = new ThemeService();

    expect(service.dark()).toBe(true);
    expect(html.classList.contains('dark')).toBe(true);
  });

  it('a escolha salva tem prioridade sobre a preferência do sistema', () => {
    stubLocalStorage({ theme: 'light' });
    mockSystemPrefersDark(true);

    const service = new ThemeService();

    expect(service.dark()).toBe(false);
    expect(html.classList.contains('dark')).toBe(false);
  });

  it('toggle alterna o tema, aplica a classe no <html> e salva a escolha', () => {
    const store = stubLocalStorage();
    const service = new ThemeService();

    service.toggle();
    expect(service.dark()).toBe(true);
    expect(html.classList.contains('dark')).toBe(true);
    expect(store.get('theme')).toBe('dark');

    service.toggle();
    expect(service.dark()).toBe(false);
    expect(html.classList.contains('dark')).toBe(false);
    expect(store.get('theme')).toBe('light');
  });
});
