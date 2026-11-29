import { ConfirmService } from './confirm.service';

describe('ConfirmService', () => {
  it('guarda a pergunta até o usuário responder', () => {
    const service = new ConfirmService();

    service.ask('Excluir?', () => {});

    expect(service.request()?.message).toBe('Excluir?');
  });

  it('executa a ação e fecha ao confirmar', () => {
    const service = new ConfirmService();
    const action = vi.fn();
    service.ask('Excluir?', action);

    service.confirm();

    expect(action).toHaveBeenCalled();
    expect(service.request()).toBeNull();
  });

  it('não executa a ação e fecha ao cancelar', () => {
    const service = new ConfirmService();
    const action = vi.fn();
    service.ask('Excluir?', action);

    service.cancel();

    expect(action).not.toHaveBeenCalled();
    expect(service.request()).toBeNull();
  });
});
