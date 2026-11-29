import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { stubLocalStorage } from './testing/test-helpers';

describe('App', () => {
  beforeEach(async () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }));
    document.documentElement.classList.remove('dark');

    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should create the app', () => {
    stubLocalStorage();
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('aplica o tema salvo assim que o app abre', () => {
    stubLocalStorage({ theme: 'dark' });

    TestBed.createComponent(App);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
