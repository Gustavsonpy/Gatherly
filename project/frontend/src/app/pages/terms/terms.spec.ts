import { TestBed } from '@angular/core/testing';
import { routes } from '../../app.routes';
import { Terms } from './terms';

describe('Terms', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({ imports: [Terms] });
    const fixture = TestBed.createComponent(Terms);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('mostra os termos de uso e a política de privacidade', () => {
    const titles = Array.from(render().querySelectorAll('h2')).map((h) => h.textContent?.trim());

    expect(titles).toContain('Termos de uso');
    expect(titles).toContain('Política de privacidade');
  });

  it('lista os dados coletados, incluindo e-mail e data de nascimento', () => {
    const text = render().textContent ?? '';

    expect(text).toContain('E-mail');
    expect(text).toContain('Data de nascimento');
  });

  it('a rota /termos é pública (não exige login) e carrega a página', async () => {
    const route = routes.find((r) => r.path === 'termos');

    expect(route).toBeDefined();
    expect(route?.canActivate).toBeUndefined();
    expect(await route?.loadComponent?.()).toBe(Terms);
  });

  it('mostra o e-mail de contato para pedir a exclusão dos dados', () => {
    const link = render().querySelector<HTMLAnchorElement>('a[href="mailto:gatherlyctl@gmail.com"]');

    expect(link?.textContent?.trim()).toBe('gatherlyctl@gmail.com');
  });
});
