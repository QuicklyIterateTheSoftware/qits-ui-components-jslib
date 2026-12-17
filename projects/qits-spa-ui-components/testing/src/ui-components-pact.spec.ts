import { provideHttpClient, withFetch } from '@angular/common/http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import {
  provideQitsPlatformOrigins,
  provideQitsProjects,
  provideQitsStandardReportKinds,
} from '@qits/ui-components';

import type { UiComponentsAppProviders } from './blocks';
import {
  runUiComponentsPact,
  uiComponentsFeatures,
  uiComponentsPactFile,
} from './ui-components-pact';
import { uiComponentsSymbolUses } from './sources';
import { UI_COMPONENTS_ARTIFACT, UI_COMPONENTS_REPOSITORY, uiComponentsVia } from './via';

/**
 * `uiComponentsPact` end to end, on a made-up consumer in a scratch directory: which features its
 * config and sources turn on, the files it writes and compares, and the guard. The committed pacts
 * go to the scratch directory too, under a switch of this spec's own, so nothing here writes into
 * the repository.
 */
const SWITCH = 'QITS_UI_COMPONENTS_PACT_SPEC_UPDATE';
const via = {
  repository: UI_COMPONENTS_REPOSITORY,
  artifact: UI_COMPONENTS_ARTIFACT,
  version: '1.0.0',
};

const ORIGINS = provideQitsPlatformOrigins({ platformDomain: 'qits.example.com' });

let root: string;
const at = (path: string) => relative(process.cwd(), join(root, path));
const source = (path: string, text: string) => {
  mkdirSync(join(root, 'src/app', path, '..'), { recursive: true });
  writeFileSync(join(root, 'src/app', path), text);
};
const run = (consumer: string, providers: UiComponentsAppProviders) =>
  runUiComponentsPact({
    consumer,
    appConfig: { providers },
    sources: at('src/app'),
    pacts: at('pacts'),
    updateSwitch: SWITCH,
    via,
  });
const committed = (consumer: string, provider: string) =>
  JSON.parse(
    readFileSync(
      join(root, 'pacts', `${consumer}_qits-ui-components-jslib_${provider}.json`),
      'utf8',
    ),
  );

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'qits-ui-components-pact-spec-'));
});
afterEach(() => {
  delete process.env[SWITCH];
  rmSync(root, { recursive: true, force: true });
});

describe('uiComponentsFeatures', () => {
  it('counts what a config resolves', () => {
    expect(uiComponentsFeatures([provideHttpClient(withFetch()), ORIGINS])).toEqual([]);
    expect(
      uiComponentsFeatures([
        provideHttpClient(withFetch()),
        ORIGINS,
        provideQitsProjects(),
        provideQitsStandardReportKinds(),
      ]),
    ).toEqual(['PROJECTS', 'REPOSITORIES', 'SOURCE_FILE', 'RAW_FILE']);
  });

  it('counts a root-provided client where the sources use it, and a registration only where it resolves', () => {
    source('work/work-page.html', '<qits-work-ref [qualifiedId]="id()" />');
    source('app.config.ts', 'export const c = [provideQitsProjects()];');
    const uses = uiComponentsSymbolUses(join(root, 'src/app'));
    expect(uiComponentsFeatures([provideHttpClient()], uses)).toEqual(['WORK_BRIEFS']);
  });
});

describe('runUiComponentsPact', () => {
  it('writes one pact per provider the consumer calls, and passes once committed', async () => {
    source('app.config.ts', 'export const c = [provideQitsProjects()];');
    const providers = [provideHttpClient(withFetch()), ORIGINS, provideQitsProjects()];

    await expect(run('qits-demo-frontend', providers)).rejects.toThrow(/does not exist/);

    process.env[SWITCH] = 'true';
    const result = await run('qits-demo-frontend', providers);
    expect(result.features).toEqual(['PROJECTS', 'REPOSITORIES']);
    expect(Object.keys(result.files).sort()).toEqual([
      'qits-githost-goservice',
      'qits-projects-goservice',
    ]);

    const projects = committed('qits-demo-frontend', 'qits-projects-goservice');
    expect(projects.consumer.name).toBe('qits-demo-frontend');
    expect(projects.provider.name).toBe('qits-projects-goservice');
    const picker = projects.interactions.find(
      (i: { description: string }) => i.description === 'show-project-picker: listProjects',
    );
    expect(picker.comments.references['qits-via']).toEqual(via);
    expect(picker.comments.references['qits-trigger']).toEqual({
      kind: 'ui',
      app: 'qits-demo-frontend',
      interaction: 'show-project-picker',
    });
    expect(projects.interactions).toHaveLength(1);
    const repositories = committed('qits-demo-frontend', 'qits-githost-goservice');
    expect(repositories.interactions.map((i: { description: string }) => i.description)).toEqual([
      'show-project-repositories: listProjectRepositoryRecords',
    ]);

    delete process.env[SWITCH];
    await run('qits-demo-frontend', providers);
  });

  it('refuses a committed pact for a provider the consumer no longer calls', async () => {
    // Work briefs alone: a call to qits-projects-goservice, none to qits-githost-goservice.
    source('work/work-page.html', '<qits-work-ref [qualifiedId]="id()" />');
    const providers = [provideHttpClient(withFetch()), ORIGINS];
    process.env[SWITCH] = 'true';
    await run('qits-demo-frontend', providers);
    const stale = join(
      root,
      'pacts',
      uiComponentsPactFile('qits-demo-frontend', 'qits-githost-goservice'),
    );
    writeFileSync(stale, '{}');
    delete process.env[SWITCH];

    await expect(run('qits-demo-frontend', providers)).rejects.toThrow(
      /no @qits\/ui-components call to qits-githost-goservice/,
    );
    process.env[SWITCH] = 'true';
    await run('qits-demo-frontend', providers);
    expect(existsSync(stale)).toBe(false);
  });

  it('fails when a source uses a calling symbol its pacts do not cover', async () => {
    // Provided in a route, out of the config the helper boots: the sidebar would ship unpacted.
    source(
      'app.routes.ts',
      'export const routes = [{ path: "", providers: [provideQitsRepositories()] }];',
    );
    process.env[SWITCH] = 'true';
    await expect(
      run('qits-demo-frontend', [provideHttpClient(withFetch()), ORIGINS]),
    ).rejects.toThrow(
      /app\.routes\.ts uses provideQitsRepositories, but no pact holds REPOSITORIES \(qits-githost-goservice listProjectRepositoryRecords\)/,
    );
    expect(existsSync(join(root, 'pacts'))).toBe(false);
  });

  it('refuses a package name for the consumer', async () => {
    await expect(run('@qits/spa-ci', [])).rejects.toThrow(/no repository name/);
  });
});

describe('uiComponentsVia', () => {
  it('names the version the consumer resolves', () => {
    mkdirSync(join(root, 'node_modules/@qits/ui-components'), { recursive: true });
    writeFileSync(
      join(root, 'node_modules/@qits/ui-components/package.json'),
      JSON.stringify({ name: '@qits/ui-components', version: '2026.1018.141324' }),
    );
    mkdirSync(join(root, 'app'));
    expect(uiComponentsVia(join(root, 'app'))).toEqual({
      repository: 'qits-ui-components-jslib',
      artifact: '@qits/ui-components',
      version: '2026.1018.141324',
    });
  });

  it('says so when the consumer has no @qits/ui-components installed', () => {
    expect(() => uiComponentsVia(root)).toThrow(/no @qits\/ui-components in any node_modules/);
  });
});
