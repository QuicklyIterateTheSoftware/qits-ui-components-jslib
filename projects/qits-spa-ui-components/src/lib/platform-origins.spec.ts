import { TestBed } from '@angular/core/testing';

import {
  injectQitsPlatformOrigins,
  provideQitsPlatformOrigins,
  QITS_PLATFORM_ORIGINS,
  qitsDomainOrigins,
  type QitsPlatformOrigins,
} from './platform-origins';

describe('qitsDomainOrigins', () => {
  it('puts every application under the platform domain, and the landing app at its apex', () => {
    const origins = qitsDomainOrigins('qits.example.com');
    expect(origins.api('projects')).toBe('https://projects.qits.example.com');
    expect(origins.api('ci')).toBe('https://ci.qits.example.com');
    expect(origins.api('events')).toBe('https://events.qits.example.com');
    expect(origins.page('githost')).toBe('https://githost.qits.example.com');
    expect(origins.page('landing')).toBe('https://qits.example.com');
  });

  it('accepts a port, for a local platform', () => {
    expect(qitsDomainOrigins('qits.localhost:8443').api('ci')).toBe(
      'https://ci.qits.localhost:8443',
    );
  });

  it.each(['', 'https://qits.example.com', 'qits.example.com/', 'qits.example.com/x', 'localhost'])(
    'refuses %j, which is not a bare host name',
    (value) => {
      expect(() => qitsDomainOrigins(value)).toThrow(/bare host name/);
    },
  );
});

describe('provideQitsPlatformOrigins', () => {
  it('provides the origins under a platform domain', () => {
    TestBed.configureTestingModule({
      providers: [provideQitsPlatformOrigins({ platformDomain: 'qits.example.com' })],
    });
    expect(TestBed.inject(QITS_PLATFORM_ORIGINS).api('projects')).toBe(
      'https://projects.qits.example.com',
    );
  });

  it("provides an application's own origins as given", () => {
    const own: QitsPlatformOrigins = { api: () => 'https://a.example', page: () => '' };
    TestBed.configureTestingModule({ providers: [provideQitsPlatformOrigins(own)] });
    expect(TestBed.inject(QITS_PLATFORM_ORIGINS)).toBe(own);
  });

  it('refuses a platform domain that is not a bare host name at once', () => {
    expect(() =>
      provideQitsPlatformOrigins({ platformDomain: 'https://qits.example.com' }),
    ).toThrow(/bare host name/);
  });
});

describe('injectQitsPlatformOrigins', () => {
  it('fails without the provider, and names it', () => {
    expect(() => TestBed.runInInjectionContext(() => injectQitsPlatformOrigins())).toThrow(
      /provideQitsPlatformOrigins/,
    );
  });
});
