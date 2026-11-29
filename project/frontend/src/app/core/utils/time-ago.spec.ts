import { timeAgo } from './time-ago';

describe('timeAgo', () => {
  const now = new Date('2030-01-10T12:00:00Z');
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();

  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  it('retorna "agora" para menos de 1 minuto', () => {
    expect(timeAgo(ago(30 * 1000), now)).toBe('agora');
  });

  it('retorna minutos para menos de 1 hora', () => {
    expect(timeAgo(ago(5 * MIN), now)).toBe('há 5 min');
  });

  it('retorna horas para menos de 1 dia', () => {
    expect(timeAgo(ago(3 * HOUR), now)).toBe('há 3 h');
  });

  it('retorna "há 1 dia" no singular', () => {
    expect(timeAgo(ago(DAY), now)).toBe('há 1 dia');
  });

  it('retorna dias no plural', () => {
    expect(timeAgo(ago(4 * DAY), now)).toBe('há 4 dias');
  });
});
