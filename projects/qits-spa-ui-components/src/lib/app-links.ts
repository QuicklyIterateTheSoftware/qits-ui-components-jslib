import { DOCUMENT, inject, Injectable, InjectionToken } from '@angular/core';
import { Router } from '@angular/router';

import { injectQitsPlatformOrigins, type QitsPlatformApp } from './platform-origins';
import { scopePath, type QitsScope } from './scope';

/**
 * The origin the browser has this SPA open at — the seam a spec replaces to say "we are on the ci
 * host". The factory reads the document rather than `window`, so a server render has an answer too.
 */
export const QITS_BROWSER_ORIGIN = new InjectionToken<string>('QITS_BROWSER_ORIGIN', {
  providedIn: 'root',
  factory: () => inject(DOCUMENT).location?.origin ?? '',
});

/**
 * The sentence every SPA shows where a private application cannot be reached from this browser —
 * one shared string, so the hint reads the same wherever it appears. It names the two things that
 * put a browser on the tunnel: the companion (`qits network-access up`) and the proxy auto-config
 * file it serves.
 */
export const QITS_PRIVATE_APP_HINT =
  'This service is private: it answers only through the network-access tunnel. Run ' +
  "“qits network-access up” and set this browser's proxy auto-config URL to " +
  'http://127.0.0.1:47813/proxy.pac.';

/** `a` + `b` with exactly one slash between them, whatever each side brought. */
function join(prefix: string, path: string): string {
  return `${prefix.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

/** The host part of an origin, port included — or `undefined` for something that is not one. */
export function qitsHostOf(origin: string | undefined): string | undefined {
  if (!origin) return undefined;
  try {
    return new URL(origin).host;
  } catch {
    return undefined;
  }
}

/**
 * Addresses of the *other* applications on this platform, from `QITS_PLATFORM_ORIGINS`.
 *
 * <p>Every application is its own host, and every SPA shares one URL grammar beneath it, so a
 * cross-application link is the application's origin plus the scope path of what is on screen.
 * Nothing here is compiled in or guessed: an application that has not provided the origins fails
 * when it first asks for one ({@link injectQitsPlatformOrigins}).
 *
 * <p>Full-document links on purpose. The destination is a different Angular application, so
 * `routerLink` would compile and go nowhere.
 */
@Injectable({ providedIn: 'root' })
export class QitsAppLinks {
  private readonly origins = injectQitsPlatformOrigins();
  private readonly browserOrigin = inject(QITS_BROWSER_ORIGIN);
  private readonly doc = inject(DOCUMENT);
  /**
   * Optional: an application always has one, a bare spec of this service need not. The router is
   * asked before the document because it is the address the reader actually navigated to.
   */
  private readonly router = inject(Router, { optional: true });

  /** The origin of `app`'s API calls, no trailing slash. */
  apiOrigin(app: QitsPlatformApp): string {
    return this.origins.api(app).replace(/\/+$/, '');
  }

  /** {@link apiOrigin} joined to `path`: `https://projects.qits.example/projects/api/projects`. */
  apiUrl(app: QitsPlatformApp, path: string): string {
    return join(this.apiOrigin(app), path);
  }

  /** The origin of `app` opened as a page, no trailing slash. */
  pageOrigin(app: QitsPlatformApp): string {
    return this.origins.page(app).replace(/\/+$/, '');
  }

  /** A link into another application: its page origin, the scope path, then `path`. */
  href(app: QitsPlatformApp, path: string, scope?: QitsScope): string {
    return join(this.pageOrigin(app), join(scopePath(scope), path));
  }

  /** Whether this SPA is open on `app`'s host. */
  isOn(app: QitsPlatformApp): boolean {
    const host = qitsHostOf(this.pageOrigin(app));
    return host !== undefined && host === qitsHostOf(this.browserOrigin);
  }

  /** The path the reader is on: the router's URL where there is one, else the document's. */
  currentPath(): string {
    const url = this.router?.url ?? this.doc.location?.pathname ?? '/';
    return url.split(/[?#]/, 1)[0] || '/';
  }
}
