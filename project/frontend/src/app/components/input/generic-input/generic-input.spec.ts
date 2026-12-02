import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { GenericInput } from './generic-input';

describe('GenericInput', () => {
  let component: GenericInput;
  let fixture: ComponentFixture<GenericInput>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenericInput],
    }).compileComponents();

    fixture = TestBed.createComponent(GenericInput);
    fixture.componentRef.setInput('id', 'email');
    fixture.componentRef.setInput('label', 'E-mail');
    fixture.componentRef.setInput('control', new FormControl(''));
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('alterna a visibilidade da senha', () => {
    fixture.componentRef.setInput('type', 'password');
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.type).toBe('password');

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(component.passwordVisible()).toBe(true);
    expect(input.type).toBe('text');
  });

  it('usa fundo branco por padrão', () => {
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.classList).toContain('bg-surface');
    expect(input.classList).not.toContain('bg-surface-alt');
  });

  it('usa fundo cinza quando muted', () => {
    fixture.componentRef.setInput('muted', true);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.classList).toContain('bg-surface-alt');
    expect(input.classList).not.toContain('bg-surface');
  });

  it('campo bloqueado fica cinza, com cursor de bloqueado e mostra o aviso', () => {
    const control = new FormControl('ana@email.com');
    control.disable();
    fixture.componentRef.setInput('control', control);
    fixture.componentRef.setInput('hint', 'O e-mail não pode ser alterado');
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.disabled).toBe(true);
    expect(input.classList).toContain('bg-surface-alt');
    expect(input.classList).toContain('cursor-not-allowed');
    expect(fixture.nativeElement.textContent).toContain('O e-mail não pode ser alterado');
  });

  it('o aviso só aparece quando o campo está bloqueado', () => {
    fixture.componentRef.setInput('hint', 'O e-mail não pode ser alterado');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('O e-mail não pode ser alterado');
  });

  it('exibe o erro do backend quando o controle é inválido e tocado', () => {
    const control = new FormControl('');
    fixture.componentRef.setInput('control', control);
    fixture.detectChanges();

    control.setErrors({ backend: 'E-mail já existe.' });
    control.markAsTouched();
    fixture.detectChanges();

    const p: HTMLElement = fixture.nativeElement.querySelector('p');
    expect(p.textContent?.trim()).toBe('E-mail já existe.');
    expect(p.classList.contains('invisible')).toBe(false);
  });

  describe('mensagem de erro conforme o tipo do erro', () => {
    const messageFor = (errors: Record<string, unknown>) => {
      const control = new FormControl('');
      control.setErrors(errors);
      fixture.componentRef.setInput('control', control);
      return component.errorText();
    };

    it('campo obrigatório', () => {
      expect(messageFor({ required: true })).toBe('Campo obrigatório');
    });

    it('tamanho máximo', () => {
      expect(messageFor({ maxlength: { requiredLength: 150, actualLength: 151 } }))
        .toBe('Máximo de 150 caracteres');
    });

    it('tamanho mínimo', () => {
      expect(messageFor({ minlength: { requiredLength: 6, actualLength: 3 } }))
        .toBe('Mínimo de 6 caracteres');
    });

    it('valor mínimo e máximo', () => {
      expect(messageFor({ min: { min: 2, actual: 1 } })).toBe('O valor mínimo é 2');
      expect(messageFor({ max: { max: 1000, actual: 1001 } })).toBe('O valor máximo é 1000');
    });

    it('e-mail inválido', () => {
      expect(messageFor({ email: true })).toBe('E-mail inválido');
    });

    it('nome inválido', () => {
      expect(messageFor({ invalidName: true })).toBe('O nome deve conter apenas letras');
    });

    it('senhas diferentes', () => {
      expect(messageFor({ mismatch: true })).toBe('As senhas precisam ser iguais');
    });

    it('o erro do backend tem prioridade', () => {
      expect(messageFor({ backend: 'E-mail já existe.', required: true })).toBe('E-mail já existe.');
    });

    it('usa o errorMessage para erros desconhecidos', () => {
      fixture.componentRef.setInput('errorMessage', 'Valor estranho');
      expect(messageFor({ outroErro: true })).toBe('Valor estranho');
    });
  });
});
