import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { uiComponentsSymbolUses, withoutComments } from './sources';

describe('withoutComments', () => {
  it('drops line and block comments but keeps strings, URLs and inline templates', () => {
    const code = [
      '// provideQitsRepositories() is not called here',
      '/* nor QitsSourceFiles */',
      "const url = 'https://example.test/x'; // QitsRepositoryRawClient",
      'const template = `<qits-work-ref [qualifiedId]="id" /> // kept: inside a literal`;',
      'const s = "a \\" quote"; provideQitsProjects();',
    ].join('\n');
    const kept = withoutComments(code, false);
    expect(kept).not.toMatch(/provideQitsRepositories|QitsSourceFiles|QitsRepositoryRawClient/);
    expect(kept).toContain("'https://example.test/x'");
    expect(kept).toContain('<qits-work-ref [qualifiedId]="id" /> // kept: inside a literal');
    expect(kept).toContain('provideQitsProjects();');
  });

  it('drops a template comment', () => {
    expect(withoutComments('<!-- <qits-work-ref /> --><p></p>', true)).not.toContain('qits-work');
  });
});

describe('uiComponentsSymbolUses', () => {
  let root: string;
  beforeEach(() => (root = mkdtempSync(join(tmpdir(), 'qits-ui-components-sources-'))));
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('finds whole symbols and tags in application files, never in specs or stories', () => {
    mkdirSync(join(root, 'run'));
    writeFileSync(join(root, 'run/run-page.html'), '<qits-work-ref [qualifiedId]="r" />');
    writeFileSync(
      join(root, 'run/run-page.ts'),
      'inject(QitsSourceFilesFake); provideQitsProjects()',
    );
    writeFileSync(join(root, 'run/run-page.spec.ts'), 'QitsSourceFiles; QitsWorkBriefs');
    writeFileSync(join(root, 'run/x.stories.ts'), 'QitsRepositoryRawClient');
    writeFileSync(join(root, 'run/notes.md'), 'provideQitsRepositories');
    const uses = uiComponentsSymbolUses(root).map((use) => use.symbol);
    expect(uses.sort()).toEqual(['<qits-work-ref', 'provideQitsProjects']);
  });
});
