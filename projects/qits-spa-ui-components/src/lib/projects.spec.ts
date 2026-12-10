import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { provideQitsPlatformOrigins } from './platform-origins';
import { provideQitsProjects, QITS_PROJECTS, QITS_PROJECTS_URL } from './projects';
import { QITS_REPOSITORIES, QITS_REPOSITORIES_URL } from './repositories';
import { QITS_SCOPE, type QitsScopeSource } from './scope';

describe('provideQitsProjects across origins', () => {
  let projectId: WritableSignal<string | undefined>;

  function setup(options?: { readonly url?: string }, origins = true): void {
    projectId = signal<string | undefined>(undefined);
    const scope: Partial<QitsScopeSource> = { projectId, routing: 'repository' };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ...(origins ? [provideQitsPlatformOrigins({ platformDomain: 'qits.example' })] : []),
        { provide: QITS_SCOPE, useValue: scope },
        provideQitsProjects(options),
      ],
    });
    TestBed.inject(QITS_PROJECTS);
    TestBed.inject(QITS_REPOSITORIES);
    TestBed.tick();
  }

  function http(): HttpTestingController {
    return TestBed.inject(HttpTestingController);
  }

  it('asks qits-projects on its own origin, without the cookie', () => {
    setup();
    projectId.set('p1');
    TestBed.tick();

    const list = http().expectOne(`https://projects.qits.example${QITS_PROJECTS_URL}`);
    expect(list.request.withCredentials).toBe(false);
    list.flush({ entries: [{ project: { id: 'p1', slug: 'qits', name: 'qits' } }] });
    expect(TestBed.inject(QITS_PROJECTS).projects()).toHaveLength(1);

    const repositories = http().expectOne(
      `https://projects.qits.example${QITS_REPOSITORIES_URL}/p1/repositories`,
    );
    expect(repositories.request.withCredentials).toBe(false);
  });

  it('fails at startup without the platform origins', () => {
    expect(() => setup(undefined, false)).toThrow(/provideQitsPlatformOrigins/);
  });

  it('uses a url it was given exactly as given', () => {
    setup({ url: '/fixture/projects' });
    http().expectOne('/fixture/projects');
  });
});
