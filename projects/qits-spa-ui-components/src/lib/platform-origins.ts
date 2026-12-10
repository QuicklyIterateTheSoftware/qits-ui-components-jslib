import {
  inject,
  InjectionToken,
  makeEnvironmentProviders,
  type EnvironmentProviders,
} from '@angular/core';

/**
 * The platform applications this library calls or links to, by host label. `landing` is the
 * platform's apex, the landing app at `qits.<domain>`; every other one answers at
 * `<label>.qits.<domain>`.
 */
export type QitsPlatformApp = 'landing' | 'projects' | 'ci' | 'events' | 'githost';

/**
 * Where each platform application answers. The same two questions the landing app's
 * `PlatformOrigins` answers:
 *
 * - `api(app)`: the origin of `app`'s API calls and event stream.
 * - `page(app)`: the origin of `app` opened as a page (a link).
 *
 * Both are origins with no trailing slash. An application states them with
 * {@link provideQitsPlatformOrigins}; nothing in this library guesses them.
 */
export interface QitsPlatformOrigins {
  api(app: QitsPlatformApp): string;
  page(app: QitsPlatformApp): string;
}

/**
 * The origins every read and link of this library uses. **No default**: an application that uses
 * one of them without providing this fails at once, with an error that names the provider
 * ({@link injectQitsPlatformOrigins}).
 */
export const QITS_PLATFORM_ORIGINS = new InjectionToken<QitsPlatformOrigins>(
  'QITS_PLATFORM_ORIGINS',
);

/** A host name, port allowed: no scheme, no path, at least two labels. */
const PLATFORM_DOMAIN =
  /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+(:\d{1,5})?$/i;

/**
 * The origins under one platform domain — the apex host, `qits.<domain>`, such as
 * `qits.example.com`: `landing` at `https://qits.example.com`, every other application at
 * `https://<label>.qits.example.com`, for calls and pages alike.
 *
 * @throws Error for a value that is not a bare host name (a scheme, a path or an empty value).
 */
export function qitsDomainOrigins(platformDomain: string): QitsPlatformOrigins {
  if (!PLATFORM_DOMAIN.test(platformDomain ?? '')) {
    throw new Error(
      `@qits/ui-components: platformDomain must be a bare host name such as qits.example.com, ` +
        `not ${JSON.stringify(platformDomain)}`,
    );
  }
  const origin = (app: QitsPlatformApp) =>
    app === 'landing' ? `https://${platformDomain}` : `https://${app}.${platformDomain}`;
  return { api: origin, page: origin };
}

/**
 * State where the platform's applications answer. Either the platform domain, the apex host
 * (`{ platformDomain: 'qits.example.com' }`, see {@link qitsDomainOrigins}), or an object of the
 * application's own — the landing app passes its `PlatformOrigins`.
 *
 * ```ts
 * providers: [provideQitsPlatformOrigins({ platformDomain: 'qits.example.com' })]
 * ```
 *
 * @throws Error at once for a `platformDomain` that is not a bare host name.
 */
export function provideQitsPlatformOrigins(
  origins: QitsPlatformOrigins | { readonly platformDomain: string },
): EnvironmentProviders {
  const value = 'platformDomain' in origins ? qitsDomainOrigins(origins.platformDomain) : origins;
  return makeEnvironmentProviders([{ provide: QITS_PLATFORM_ORIGINS, useValue: value }]);
}

/**
 * {@link QITS_PLATFORM_ORIGINS}, or an error that says what is missing. Call it in an injection
 * context.
 */
export function injectQitsPlatformOrigins(): QitsPlatformOrigins {
  const origins = inject(QITS_PLATFORM_ORIGINS, { optional: true });
  if (!origins) {
    throw new Error(
      '@qits/ui-components: no platform origins. Provide them with ' +
        'provideQitsPlatformOrigins({ platformDomain }) before using a read or a link of this library.',
    );
  }
  return origins;
}
