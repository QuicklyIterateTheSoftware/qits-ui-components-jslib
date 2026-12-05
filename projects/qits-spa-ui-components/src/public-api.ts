export { QitsButton } from './lib/button';
export type { QitsButtonSize, QitsButtonVariant } from './lib/button';
export { QitsBadge } from './lib/badge';
export type { QitsBadgeTone } from './lib/badge';
export { QitsCard } from './lib/card';
export { QITS_THEME_DEFAULTS } from './lib/theme-defaults';
export { QitsPicker } from './lib/picker';
export type { QitsPickerOption } from './lib/picker';
export { QitsMainLayout } from './lib/main-layout';
export {
  provideQitsNavigation,
  provideQitsNavigationLinks,
  provideQitsNavigationTree,
  QITS_NAV_SLOTS,
  QITS_NAVIGATION,
  QITS_NAVIGATION_URL,
  toNavTree,
} from './lib/navigation';
export type {
  QitsAppExposure,
  QitsNavApplication,
  QitsNavEntry,
  QitsNavEntryBody,
  QitsNavigation,
  QitsNavigationSource,
  QitsNavLink,
  QitsNavSlot,
  QitsNavTree,
} from './lib/navigation';
export {
  provideQitsBuilds,
  provideQitsBuildList,
  QITS_BUILDS,
  QITS_BUILDS_FALLBACK_INTERVAL_MS,
  QITS_BUILDS_INTERVAL_MS,
  QITS_BUILDS_STREAM_ATTEMPTS,
  QITS_BUILDS_STREAM_DEBOUNCE_MS,
  QITS_BUILDS_STREAM_URL,
  QITS_BUILDS_URL,
  QITS_BUILD_RUNNING,
  QITS_EVENT_SOURCE,
  toBuilds,
} from './lib/builds';
export type {
  QitsBuild,
  QitsBuildLiveStep,
  QitsBuildRuns,
  QitsBuildsSource,
  QitsBuildStepTiming,
  QitsEventSourceFactory,
  QitsEventSourceLike,
} from './lib/builds';
export {
  QitsStepProgress,
  QITS_BUILD_STEP_GAP,
  QITS_STEP_PROGRESS_TICK_MS,
} from './lib/step-progress';
export type { QitsStepProgressStep } from './lib/step-progress';
export { QitsNavSubmenu, QitsNavSubmenuSlot } from './lib/nav-submenu';
export {
  provideQitsProjects,
  provideQitsProjectList,
  QITS_PROJECTS,
  QITS_PROJECTS_URL,
} from './lib/projects';
export type { QitsProject, QitsProjectEntries, QitsProjectsSource } from './lib/projects';
export {
  provideQitsRepositories,
  provideQitsRepositoryList,
  QITS_REPOSITORIES,
  QITS_REPOSITORIES_URL,
  QitsProjectRepositoryLookup,
} from './lib/repositories';
export type {
  QitsProjectRepositories,
  QitsRepositoriesSource,
  QitsRepository,
  QitsRepositoryEntries,
} from './lib/repositories';
export {
  parseScope,
  provideQitsScope,
  QITS_CATEGORIES,
  QITS_SCOPE,
  scopeCommands,
  scopeGroup,
  scopePath,
  UrlScope,
} from './lib/scope';
export type { QitsCategory, QitsRouting, QitsScope, QitsScopeSource } from './lib/scope';
export {
  QitsAppLinks,
  QITS_BROWSER_ORIGIN,
  QITS_GITHOST_HOST,
  QITS_PRIVATE_APP_HINT,
} from './lib/app-links';
export { QitsDiffViewer } from './lib/diff-viewer';
export { QitsChangeTree } from './lib/change-tree';
export {
  buildChangeTree,
  flattenChanges,
  qitsChangeLetter,
  qitsChangeTitle,
  qitsChangeTone,
  QITS_EMPTY_CHANGE_NODE,
} from './lib/change-tree-model';
export type {
  QitsChangeEntry,
  QitsChangeNode,
  QitsChangeNodeKind,
  QitsChangeRow,
  QitsChangeTone,
  QitsChangeType,
} from './lib/change-tree-model';
export {
  provideQitsReportKind,
  provideQitsScreenshotsReportKind,
  provideQitsStandardReportKinds,
  QITS_REPORT_KINDS,
  QITS_REPORTS_PATH,
  QitsReportsClient,
} from './lib/reports';
export type {
  QitsEntityChangesBaseline,
  QitsEntityChangesPayload,
  QitsEntityColumnChange,
  QitsEntityColumnChanges,
  QitsEntityRelationChanges,
  QitsEntityTableChange,
  QitsEntityTableStatus,
  QitsEntityUnitChange,
  QitsEntityUnitStatus,
  QitsReport,
  QitsReportBaseline,
  QitsReportContext,
  QitsReportHighlight,
  QitsReportKind,
  QitsReportSummary,
  QitsRunReportsDto,
} from './lib/reports';
export { QitsRunReports, qitsReportKindFor } from './lib/run-reports';
export { QitsReportHighlights, qitsHighlightTone } from './lib/report-highlights';
export {
  QITS_TEST_FAILURE_PREVIEW,
  QITS_TEST_RESULTS_KIND,
  QitsTestResultsReport,
} from './lib/test-results-report';
export type {
  QitsTestCoordinates,
  QitsTestFailure,
  QitsTestFailureShape,
  QitsTestResultsPayload,
  QitsTestSuite,
  QitsTestTotals,
} from './lib/test-results-report';
export {
  QITS_COVERAGE_KIND,
  QitsCoverageReport,
  qitsLineRanges,
  qitsPercent,
  qitsPointsDelta,
} from './lib/coverage-report';
export type {
  QitsCoverageDiff,
  QitsCoverageFile,
  QitsCoveragePayload,
  QitsCoverageSource,
  QitsCoverageTotal,
  QitsCoverageUncovered,
} from './lib/coverage-report';
export { QITS_CONTRACTS_REPORT_KIND, QitsContractsReport } from './lib/contracts-report';
export { QITS_CONTRACTS_KIND, readContractsPayload } from './lib/contracts-report.types';
export type {
  QitsContractChanges,
  QitsContractInteraction,
  QitsContractPair,
  QitsContractRole,
  QitsContractsPayload,
  QitsContractSides,
  QitsContractSource,
  QitsInteractionEntry,
  QitsPactEntry,
  QitsProviderState,
  QitsProviderStates,
  QitsSkippedFile,
} from './lib/contracts-report.types';
export { contractChanges, qitsInteractionKey, qitsPairKey } from './lib/contracts-diff';
export { QitsMermaidDiagram, QITS_MERMAID_LOADER } from './lib/mermaid-diagram';
export type { QitsMermaid, QitsMermaidTheme } from './lib/mermaid-diagram';
export {
  QITS_ENTITY_CHANGES_KIND,
  QITS_ENTITY_CHANGES_REPORT_KIND,
  QitsEntityChangesReport,
  qitsEntityStatusTone,
  readEntityChangesPayload,
} from './lib/entity-changes-report';
export type { QitsEntityDiagramView } from './lib/entity-changes-report';
export {
  QITS_SCREENSHOTS_REPORT_KIND,
  QitsScreenshotPaint,
  QitsScreenshotsReport,
} from './lib/screenshots-report';
export type { QitsScreenshotCompareMode } from './lib/screenshots-report';
export { asScreenshotsPayload, QITS_SCREENSHOTS_KIND } from './lib/screenshots-report.model';
export type {
  QitsScreenshotConvention,
  QitsScreenshotEntry,
  QitsScreenshotRenderer,
  QitsScreenshotRendererEntry,
  QitsScreenshotsBaseline,
  QitsScreenshotsPayload,
  QitsScreenshotStatus,
  QitsScreenshotTotals,
} from './lib/screenshots-report.model';
export { QITS_REPOSITORY_RAW_CACHE_SIZE, QitsRepositoryRawClient } from './lib/repository-raw';
export {
  decodeImage,
  diffScreenshots,
  QITS_IMAGE_DECODER,
  QITS_SCREENSHOT_DIFF_ACCENT,
  screenshotDiffOverlay,
} from './lib/screenshot-diff';
export type {
  QitsImageDataLike,
  QitsImageDecoder,
  QitsImageSize,
  QitsScreenshotDiff,
} from './lib/screenshot-diff';
export {
  classifyFailure,
  provideQitsFailureClassifier,
  QITS_FAILURE_CLASSIFIERS,
  StandardFailureClassifier,
} from './lib/failures/failure-kinds';
export type { QitsFailureClassifier, QitsFailureKind } from './lib/failures/failure-kinds';
export {
  provideQitsFailureInsight,
  QITS_FAILURE_ACTIONS,
  QITS_FAILURE_INSIGHTS,
} from './lib/failures/failure-insights';
export type {
  QitsFailureActionProvider,
  QitsFailureInsightProvider,
} from './lib/failures/failure-insights';
export { QitsFailureInsightsArea } from './lib/failures/failure-insights-area';
export {
  highlighterFor,
  JavaHighlighter,
  provideQitsSyntaxHighlighter,
  QITS_PLAIN_HIGHLIGHTER,
  QITS_SYNTAX_HIGHLIGHTERS,
  TypeScriptHighlighter,
} from './lib/failures/syntax';
export type { QitsCodeToken, QitsSyntaxHighlighter } from './lib/failures/syntax';
export { QitsCodeExcerpt } from './lib/failures/code-excerpt';
export {
  QITS_GITHOST_REPOSITORIES_PATH,
  QITS_SOURCE_FILE_MAX_BYTES,
  QitsSourceFiles,
} from './lib/failures/source-files';
export type { QitsSourceFile, QitsSourceFileResponse } from './lib/failures/source-files';
export {
  QITS_CODE_PREVIEW_MAX_LINES,
  QitsCodePreview,
  QitsCodePreviewInsight,
} from './lib/failures/code-preview-insight';
export { provideQitsStandardFailureInsights } from './lib/failures/standard-failure-insights';
export {
  provideQitsWorkBriefs,
  QITS_WORK_BRIEF_SOURCE,
  QITS_WORK_BRIEFS_MAX_IDS,
  QITS_WORK_BRIEFS_PATH,
  QitsWorkBriefs,
} from './lib/work-briefs';
export type {
  QitsWorkBrief,
  QitsWorkBriefSource,
  QitsWorkBriefsResponse,
  QitsWorkBriefState,
} from './lib/work-briefs';
export {
  QITS_WORK_LINK,
  QitsWorkRef,
  qitsRelativeTime,
  qitsWorkDetailPath,
  qitsWorkExit,
  qitsWorkStatusTone,
} from './lib/work-ref';
export type { QitsWorkExitLink, QitsWorkLink, QitsWorkLinkFactory } from './lib/work-ref';
export { QitsCommitMessage, qitsCommitMessageRuns } from './lib/commit-message';
export type { QitsCommitMessageRun } from './lib/commit-message';
export { qitsLinkWorkIds, QitsWorkRefs } from './lib/work-refs';
export type { QitsWorkIdsDisposer } from './lib/work-refs';
