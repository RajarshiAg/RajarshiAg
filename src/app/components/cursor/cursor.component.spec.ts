import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Cursor } from './cursor.component';

describe('Cursor', () => {
  let fixture: ComponentFixture<Cursor>;

  const stubMedia = (opts: { fine: boolean; reduce: boolean }) => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-motion: reduce') ? opts.reduce : opts.fine,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  };

  const create = async () => {
    await TestBed.configureTestingModule({ imports: [Cursor] }).compileComponents();
    fixture = TestBed.createComponent(Cursor);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  afterEach(() => {
    stubMedia({ fine: false, reduce: false });
    TestBed.resetTestingModule();
  });

  it('is hidden from assistive technology', async () => {
    stubMedia({ fine: true, reduce: false });
    expect((await create()).getAttribute('aria-hidden')).toBe('true');
  });

  it('stays off on a coarse pointer', async () => {
    stubMedia({ fine: false, reduce: false });
    expect((await create()).dataset['on']).toBeUndefined();
  });

  it('stays off under reduced motion, even with a fine pointer', async () => {
    stubMedia({ fine: true, reduce: true });
    expect((await create()).dataset['on']).toBeUndefined();
  });
});
