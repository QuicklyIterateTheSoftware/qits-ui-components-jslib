import { Component, signal, type Provider } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  applicationConfig,
  argsToTemplate,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { QITS_BROWSER_ORIGIN } from './app-links';
import { QitsBadge } from './badge';
import { QitsCard } from './card';
import { QitsMainLayout, type QitsNavLink } from './main-layout';
import { QitsNavSubmenu } from './nav-submenu';
import { provideQitsPlatformOrigins } from './platform-origins';
import { provideQitsProjectList, QITS_PROJECTS, type QitsProject } from './projects';
import { provideQitsRepositoryList, type QitsRepository } from './repositories';
import { QITS_SCOPE, type QitsScope } from './scope';

/** Stand-in for whatever an app routes into the layout. */
@Component({
  selector: 'qits-story-child',
  imports: [QitsBadge, QitsCard],
  template: `
    @for (run of runs; track run) {
      <qits-card heading="Latest run" [subheading]="run" elevated style="margin-bottom: 12px">
        <qits-badge label="SUCCESS" tone="success" />
      </qits-card>
    }
  `,
})
class Child {
  protected readonly runs = Array.from({ length: 12 }, (_, i) => `main @ commit ${12 - i}`);
}

const PROJECTS_ORIGIN = 'https://projects.dev.example.com';

/** A flat list of links, for an application that draws its own. */
const DEMO_LINKS: readonly QitsNavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'CI', href: '/ci/' },
  { label: 'Deployments', href: '/platform-deployments/' },
  { label: 'Artifacts', href: '/artifacts/' },
  { label: 'Projects', href: '/projects/' },
];

const DEMO_PROJECTS: readonly QitsProject[] = [
  { id: 'p1', slug: 'qits', name: 'qits' },
  { id: 'p2', slug: 'payments', name: 'Payments' },
  { id: 'p3', slug: 'platform-infra', name: 'Platform infrastructure' },
];

/** A half-migrated platform: three repositories filed under a component, three only archetyped. */
const DEMO_REPOSITORIES: readonly QitsRepository[] = [
  { id: 'r1', name: 'qits-ci-service', component: 'qits-ci', category: 'services' },
  { id: 'r2', name: 'qits-ci-frontend', component: 'qits-ci', category: 'frontends' },
  { id: 'r3', name: 'qits-projects-service', component: 'qits-projects', category: 'services' },
  { id: 'r4', name: 'qits-workspaces', category: 'services' },
  { id: 'r5', name: 'qits-eventstream', category: 'libs' },
  // An app, not a frontend: it is deployed on its own rather than carried inside a service.
  { id: 'r6', name: 'qits-home-app', category: 'apps' },
];

/**
 * The workbench is served from `/iframe.html`, so the address says nothing about a project. A
 * literal scope stands in for the one an application reads out of its own URL.
 */
function scopeAt(scope: QitsScope): Provider {
  return {
    provide: QITS_SCOPE,
    useValue: {
      scope: signal(scope),
      projectId: signal(scope.project ? 'p1' : undefined),
      repositoryId: signal(scope.repository ? 'r1' : undefined),
      routing: 'repository' as const,
      select: () => undefined,
    },
  };
}

// The layout hosts a `<router-outlet />`, which needs a router in scope. `applicationConfig` is where
// the angular-vite framework takes providers, and the literal sources stand in for the platform
// without a request being made.
//
// The breakpoint is CSS, so the way to see both shapes is the viewport toolbar, or simply a
// narrower browser window — there is no `mobile` input to flip.
const meta: Meta<QitsMainLayout> = {
  title: 'Layout/MainLayout',
  component: QitsMainLayout,
  tags: ['autodocs'],
  args: { brand: 'qits' },
  decorators: [
    applicationConfig({
      providers: [
        provideRouter([]),
        provideQitsPlatformOrigins({ platformDomain: 'dev.example.com' }),
        provideQitsProjectList(DEMO_PROJECTS),
        provideQitsRepositoryList(DEMO_REPOSITORIES, 'r9'),
        scopeAt({}),
        { provide: QITS_BROWSER_ORIGIN, useValue: PROJECTS_ORIGIN },
      ],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `<qits-main-layout ${argsToTemplate(args)} />`,
  }),
};

export default meta;
type Story = StoryObj<QitsMainLayout>;

/** A flat list of links, the current one matched against the document base. */
export const Default: Story = { args: { links: DEMO_LINKS } };

export const Branded: Story = { args: { brand: 'qits ci', links: DEMO_LINKS } };

/**
 * A project in scope. The Project node and what belongs to the project come first, then one group
 * per **component** that has repositories, and the archetype categories below for the repositories
 * the platform has not given one — the sidebar the platform's own URL grammar makes possible.
 */
export const Grouped: Story = {
  decorators: [applicationConfig({ providers: [scopeAt({ project: 'qits' })] })],
};

/**
 * A repository in scope, read from a browser on the projects host: its row is the page.
 */
export const RepositoryInScope: Story = {
  name: 'Repository in scope',
  decorators: [
    applicationConfig({
      providers: [scopeAt({ project: 'qits', group: 'qits-ci', repository: 'qits-ci-service' })],
    }),
  ],
};

/**
 * An application's own list — a preview, a section it owns. A non-empty `links` wins over the
 * project tree.
 */
export const OwnLinks: Story = {
  name: 'Own links',
  args: {
    brand: 'qits docs',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Guides', href: '/docs/guides/' },
      { label: 'Reference', href: '/docs/reference/' },
    ],
  },
};

/**
 * Nothing to draw: no list and no project in scope. One way out — the platform's own root, which
 * is not a registry entry and so cannot go stale — under a line saying what happened.
 */
export const Stranded: Story = {};

/**
 * An application's own sub-menu, under the row that is that application. The layout gives it a
 * bare block and styles nothing inside it — everything visible here belongs to the story.
 *
 * Declare the `<ng-template qitsNavSubmenu>` in the app shell beside the `<router-outlet />`, never
 * inside a page: a page's declaration is rebuilt on every navigation, and the panel would lose its
 * scroll position and its open groups on each hop.
 */
export const WithSubmenu: Story = {
  name: 'With a sub-menu',
  decorators: [
    moduleMetadata({ imports: [QitsNavSubmenu] }),
    applicationConfig({
      providers: [scopeAt({ project: 'qits', group: 'qits-ci', repository: 'qits-ci-service' })],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `
      <qits-main-layout ${argsToTemplate(args)} />
      <ng-template qitsNavSubmenu>
        <ul style="list-style:none;margin:0;padding:0 8px 8px 22px;font-size:13px">
          <li><a href="/getting-started/" style="color: var(--color-fg-soft)">Getting started</a></li>
          <li><a href="/architecture/" style="color: var(--color-fg-soft)">Architecture</a></li>
          <li><a href="/reference/" style="color: var(--color-fg-soft)">Reference</a></li>
        </ul>
      </ng-template>
    `,
  }),
};

/**
 * The top-left slot as the platform ships it: the project picker where a wordmark would be. Every
 * resource on this platform belongs to a project, so which one is open is the outermost fact about
 * a page — above the links, because it scopes them.
 *
 * With nothing picked the picker *is* its own list, so the bar is as tall as the projects there
 * are; picking one collapses the list into the pill and the bar shrinks back to a row.
 */
export const WithProjectPicker: Story = {
  name: 'With the project picker',
  decorators: [
    applicationConfig({ providers: [provideRouter([{ path: '**', component: Child }])] }),
  ],
};

/**
 * The list has not arrived. The slot says so rather than showing an empty picker, which would read
 * as a platform holding no projects — a different fact, and a discouraging one to show by accident.
 */
export const ProjectsLoading: Story = {
  name: 'Projects loading',
  decorators: [
    applicationConfig({
      providers: [
        {
          provide: QITS_PROJECTS,
          useValue: { projects: signal(undefined), failed: signal(false) },
        },
      ],
    }),
  ],
};

/**
 * The read failed. Again distinct from an empty platform, and again said in words: the reader is
 * looking at a chrome that cannot currently tell them what exists.
 */
export const ProjectsUnavailable: Story = {
  name: 'Projects unavailable',
  decorators: [applicationConfig({ providers: [provideQitsProjectList([], { failed: true })] })],
};

/**
 * The layout is a *route* component: nothing sits inside its tags, the child routes render into its
 * `<router-outlet />`. This story wires one up so the content area has something in it, and so the
 * scrolling — content only, navigation fixed — is visible.
 */
export const WithRoutedChild: Story = {
  name: 'With a routed child',
  decorators: [
    applicationConfig({
      providers: [provideRouter([{ path: '**', component: Child }]), scopeAt({ project: 'qits' })],
    }),
  ],
};
