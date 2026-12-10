import { provideLocationMocks } from '@angular/common/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { QitsAppLinks, QITS_BROWSER_ORIGIN, QITS_PRIVATE_APP_HINT } from './app-links';
import { provideQitsPlatformOrigins, type QitsPlatformOrigins } from './platform-origins';

@Component({ template: '' })
class Blank {}

describe('QitsAppLinks', () => {
  function links(
    origins: QitsPlatformOrigins | { readonly platformDomain: string } = {
      platformDomain: 'qits.example.com',
    },
    browserOrigin = 'https://ci.qits.example.com',
  ): QitsAppLinks {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: Blank }]),
        provideLocationMocks(),
        provideQitsPlatformOrigins(origins),
        { provide: QITS_BROWSER_ORIGIN, useValue: browserOrigin },
      ],
    });
    return TestBed.inject(QitsAppLinks);
  }

  it('reads API origins and URLs from the platform origins', () => {
    const appLinks = links();
    expect(appLinks.apiOrigin('projects')).toBe('https://projects.qits.example.com');
    expect(appLinks.apiUrl('ci', '/ci/api/runs/active')).toBe(
      'https://ci.qits.example.com/ci/api/runs/active',
    );
    expect(appLinks.pageOrigin('landing')).toBe('https://qits.example.com');
  });

  it('keeps calls and pages apart where the application states them apart', () => {
    const appLinks = links({
      api: (app) => `https://api-${app}.example/`,
      page: (app) => `https://page-${app}.example//`,
    });
    expect(appLinks.apiOrigin('githost')).toBe('https://api-githost.example');
    expect(appLinks.pageOrigin('githost')).toBe('https://page-githost.example');
    expect(appLinks.href('githost', 'branches/main')).toBe(
      'https://page-githost.example/branches/main',
    );
  });

  it('answers the same-origin path where an origin is the empty string', () => {
    const appLinks = links({ api: () => '', page: () => '' });
    expect(appLinks.apiUrl('projects', '/projects/api/projects')).toBe('/projects/api/projects');
  });

  it('builds a link out of the page origin, the scope and the path', () => {
    const appLinks = links();
    expect(
      appLinks.href('ci', 'runs/7', {
        project: 'qits',
        group: 'qits-ci',
        repository: 'qits-ci-service',
      }),
    ).toBe('https://ci.qits.example.com/qits/qits-ci/qits-ci-service/runs/7');
    expect(appLinks.href('projects', '', { project: 'qits' })).toBe(
      'https://projects.qits.example.com/qits/',
    );
    expect(appLinks.href('projects', '')).toBe('https://projects.qits.example.com/');
  });

  it('says whether this SPA is open on an application host', () => {
    expect(links(undefined, 'https://projects.qits.example.com').isOn('projects')).toBe(true);
    TestBed.resetTestingModule();
    expect(links(undefined, 'https://ci.qits.example.com').isOn('projects')).toBe(false);
  });

  it('reads the path the reader is on from the router, without query or fragment', async () => {
    const appLinks = links();
    await TestBed.inject(Router).navigateByUrl('/qits/runs/1?tab=log#top');
    expect(appLinks.currentPath()).toBe('/qits/runs/1');
  });

  it('fails without the platform origins, and names the provider', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    expect(() => TestBed.inject(QitsAppLinks)).toThrow(/provideQitsPlatformOrigins/);
  });

  it('names the tunnel and the proxy auto-config URL in its private-app hint', () => {
    expect(QITS_PRIVATE_APP_HINT).toContain('qits network-access up');
    expect(QITS_PRIVATE_APP_HINT).toContain('http://127.0.0.1:47813/proxy.pac');
  });
});
