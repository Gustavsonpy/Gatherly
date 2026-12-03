import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Register } from './register';
import { UserService } from '../../core/user/user.service';

describe('Register', () => {
  let userService: { create: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };

  const validForm = {
    name: 'Ana',
    email: 'ana@email.com',
    password: '123456',
    confirm_password: '123456',
    birthDate: '2000-01-01',
    acceptTerms: true,
  };

  function create() {
    TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        { provide: UserService, useValue: userService },
        { provide: Router, useValue: router },
      ],
    });
    const fixture = TestBed.createComponent(Register);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  beforeEach(() => {
    userService = { create: vi.fn() };
    router = { navigate: vi.fn() };
  });

  it('should create', () => {
    expect(create()).toBeTruthy();
  });

  it('não envia quando as senhas não coincidem', () => {
    const c = create();
    c.form.setValue({ ...validForm, confirm_password: '654321' });

    c.submit();

    expect(c.form.controls.confirm_password.hasError('mismatch')).toBe(true);
    expect(userService.create).not.toHaveBeenCalled();
  });

  it('cria o usuário e navega para /login', () => {
    userService.create.mockReturnValue(of({}));
    const c = create();
    c.form.setValue(validForm);

    c.submit();

    expect(userService.create).toHaveBeenCalledWith({
      name: 'Ana', email: 'ana@email.com', password: '123456', birthday: '2000-01-01',
    });
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('aplica erros de campo retornados pelo backend', () => {
    userService.create.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: { fieldErrors: { email: ['Já existe uma conta com esse e-mail.'] } },
          }),
      ),
    );
    const c = create();
    c.form.setValue(validForm);

    c.submit();

    expect(c.form.controls.email.errors).toEqual({ backend: 'Já existe uma conta com esse e-mail.' });
    expect(c.errorMessage()).toBeNull();
    expect(c.loading()).toBe(false);
  });

  it('usa os mesmos limites de tamanho do backend', () => {
    const { name, email, password } = create().form.controls;

    name.setValue('a'.repeat(150));
    expect(name.valid).toBe(true);
    name.setValue('a'.repeat(151));
    expect(name.hasError('maxlength')).toBe(true);

    email.setValue('a'.repeat(60) + '@' + 'b'.repeat(36) + '.com'); // 101 caracteres
    expect(email.valid).toBe(true);

    password.setValue('a'.repeat(72));
    expect(password.valid).toBe(true);
    password.setValue('a'.repeat(73));
    expect(password.hasError('maxlength')).toBe(true);
  });

  it('não envia quando o nome tem só números', () => {
    const c = create();
    c.form.setValue({ ...validForm, name: '12345' });

    c.submit();

    expect(c.form.controls.name.hasError('invalidName')).toBe(true);
    expect(userService.create).not.toHaveBeenCalled();
  });

  it('não envia quando o e-mail não tem domínio completo', () => {
    const c = create();
    c.form.setValue({ ...validForm, email: 'ana@email' });

    c.submit();

    expect(c.form.controls.email.hasError('email')).toBe(true);
    expect(userService.create).not.toHaveBeenCalled();
  });

  it('exibe a mensagem de erro geral na tela', () => {
    userService.create.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500, error: { errors: ['Erro no servidor.'] } })),
    );
    const fixture = TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        { provide: UserService, useValue: userService },
        { provide: Router, useValue: router },
      ],
    }).createComponent(Register);
    fixture.componentInstance.form.setValue(validForm);

    fixture.componentInstance.submit();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Erro no servidor.');
  });

  it('não envia sem aceitar os termos de uso', () => {
    const c = create();
    c.form.setValue({ ...validForm, acceptTerms: false });

    c.submit();

    expect(c.form.controls.acceptTerms.hasError('required')).toBe(true);
    expect(userService.create).not.toHaveBeenCalled();
  });

  it('avisa na tela quando tenta criar a conta sem aceitar os termos', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        { provide: UserService, useValue: userService },
        { provide: Router, useValue: router },
      ],
    }).createComponent(Register);
    fixture.componentInstance.form.setValue({ ...validForm, acceptTerms: false });

    fixture.componentInstance.submit();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Você deve aceitar os Termos de Uso e a Política de Privacidade para continuar.');
  });

  it('o checkbox dos termos tem um label associado', () => {
    create();
    const checkbox = document.querySelector<HTMLInputElement>('input[type="checkbox"]#accept-terms');

    expect(checkbox).not.toBeNull();
    expect(document.querySelector('label[for="accept-terms"]')).not.toBeNull();
  });

  it('os links dos termos abrem a página /termos em uma nova aba', () => {
    create();
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href="/termos"]'));

    expect(links.map((a) => a.textContent?.trim())).toEqual(['Termos de uso', 'Política de privacidade']);
    links.forEach((a) => {
      expect(a.target).toBe('_blank');
      expect(a.rel).toContain('noopener');
    });
  });
});
