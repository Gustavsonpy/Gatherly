import { TestBed } from '@angular/core/testing';
import { ConfirmModal } from './confirm-modal';
import { ConfirmService } from '../../core/confirm/confirm.service';

describe('ConfirmModal', () => {
  function setup() {
    const fixture = TestBed.createComponent(ConfirmModal);
    const service = TestBed.inject(ConfirmService);
    const action = vi.fn();
    const buttonByText = (text: string) =>
      Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button'))
        .find((b) => b.textContent?.trim() === text)!;
    return { fixture, service, action, buttonByText };
  }

  it('não aparece quando não há pergunta', () => {
    const { fixture } = setup();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('mostra a pergunta e executa a ação ao clicar em "Confirmar"', () => {
    const { fixture, service, action, buttonByText } = setup();
    service.ask('Excluir o evento?', action);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Excluir o evento?');

    buttonByText('Confirmar').click();
    fixture.detectChanges();

    expect(action).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('fecha sem executar ao clicar em "Cancelar"', () => {
    const { fixture, service, action, buttonByText } = setup();
    service.ask('Excluir o evento?', action);
    fixture.detectChanges();

    buttonByText('Cancelar').click();
    fixture.detectChanges();

    expect(action).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });
});
