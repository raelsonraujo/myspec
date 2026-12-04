import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { formatYamlFileTree } from './file-tree.js';
import { LANGUAGES } from './languages.js';
import { readSpecManifest, readYamlFileTree, resolveSpecFile, resolveSpecFileTree, resolveWorkspace } from './lifecycle.js';
import { messages, type MessageLanguage } from './messages.js';
import { UsageError } from './providers.js';

const SMOKE_TITLE = /\b(?:smoke|fuma[cç]a)\b/i;
const CRITERION_TITLE = /^(?:AC|CA)-\d+\b/i;

const HISTORY_TITLES = Object.values(LANGUAGES).flatMap(({ workspace: { labels } }) =>
  [labels.revisionHistory, labels.approvalHistory].map((heading) => heading.replace(/^#+\s+/, '').toLowerCase()),
);

function* markdownHeadings(lines: readonly string[]) {
  let fence: string | undefined;
  for (const [index, sourceLine] of lines.entries()) {
    const line = sourceLine.replace(/\r?\n$/, '');
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
      continue;
    }
    if (marker && (marker[1][0] === '~' || !marker[2].includes('`'))) {
      fence = marker[1];
      continue;
    }
    const heading = /^ {0,3}(#{1,6})(?:[ \t]+(.*)|$)/.exec(line);
    if (!heading) continue;
    const title = (heading[2] ?? '').replace(/[ \t]+#+[ \t]*$/, '').trim();
    yield { index, level: heading[1].length, title };
  }
}

/** Selects Markdown with or without history sections, keeping fenced examples intact. */
export function selectDocumentContent(content: string, historyOnly = false, extraTitles: readonly string[] = []): string {
  const titles = new Set([...HISTORY_TITLES, ...extraTitles]);
  const lines = content.split(/(?<=\n)/);
  const parts: string[] = [];
  let start = 0;
  let historyLevel: number | undefined;
  for (const { index, level, title } of markdownHeadings(lines)) {
    if (historyLevel !== undefined && level <= historyLevel) {
      if (historyOnly) parts.push(lines.slice(start, index).join(''));
      start = index;
      historyLevel = undefined;
    }
    if (historyLevel === undefined && titles.has(title.normalize('NFC').toLowerCase())) {
      if (!historyOnly) parts.push(lines.slice(start, index).join(''));
      start = index;
      historyLevel = level;
    }
  }
  if (historyOnly === (historyLevel !== undefined)) parts.push(lines.slice(start).join(''));
  return parts.join('');
}

/** Extracts the first matching Markdown section, including its heading and subsections. */
export function extractMarkdownSection(content: string, matchesTitle: (title: string) => boolean): string | undefined {
  const lines = content.split(/\r?\n/);
  let start: { index: number; level: number } | undefined;
  for (const heading of markdownHeadings(lines)) {
    if (start) {
      if (heading.level <= start.level) return lines.slice(start.index, heading.index).join('\n').trimEnd();
    } else if (heading.level >= 2 && matchesTitle(heading.title)) {
      start = heading;
    }
  }
  return start && lines.slice(start.index).join('\n').trimEnd();
}

export function extractSmokeSection(content: string): string | undefined {
  return extractMarkdownSection(content, (title) => SMOKE_TITLE.test(title) && !CRITERION_TITLE.test(title));
}

interface ListedSpec {
  number: string;
  title: string;
  status: string;
}

const LIST_STATUSES = {
  en: [...LANGUAGES.en.workspace.specManifest.statuses, 'unregistered'],
  pt: [...LANGUAGES.pt.workspace.specManifest.statuses, 'sem registro'],
};

function parseListStatusFilter(filter: string, language: MessageLanguage): Set<string> {
  const statuses = LIST_STATUSES[language];
  const selected = new Set<string>();
  for (const item of filter.split(',')) {
    const name = item.trim().toLowerCase();
    const index = LIST_STATUSES.en.findIndex((status, i) => status === name || LIST_STATUSES.pt[i] === name);
    if (index === -1) {
      throw new UsageError(language === 'pt'
        ? `Status inválido no filtro: ${JSON.stringify(item.trim())}. Use ${statuses.join(', ')}.`
        : `Invalid filter status: ${JSON.stringify(item.trim())}. Use ${statuses.join(', ')}.`);
    }
    selected.add(statuses[index]);
  }
  return selected;
}

export function listSpecs(root: string, language: MessageLanguage = 'en', filter?: string): ListedSpec[] {
  const selected = filter === undefined ? undefined : parseListStatusFilter(filter, language);
  const displayStatuses = LIST_STATUSES[language];
  const t = messages(language);
  const ws = resolveWorkspace(root, t);
  const specsDir = join(ws.workspaceDir, ws.layout.specs);
  if (!existsSync(specsDir)) return [];

  const statuses = new Map<string, string>();
  const manifestName = [ws.layout.specManifest.fileName, LANGUAGES.en.workspace.specManifest.fileName]
    .find((name) => existsSync(join(specsDir, name)));
  if (manifestName) {
    const manifestPath = `${ws.layout.dir}/${ws.layout.specs}/${manifestName}`;
    const { format, entries } = readSpecManifest(manifestPath, join(specsDir, manifestName), t);
    for (const entry of entries) {
      const statusIndex = format.statuses.indexOf(entry[format.status] as string);
      statuses.set(entry[format.id] as string, displayStatuses[statusIndex]);
    }
  }

  const unregistered = displayStatuses[displayStatuses.length - 1];
  const specs: ListedSpec[] = [];
  for (const folder of readdirSync(specsDir).sort()) {
    const numbered = /^(\d{3})-(.+)$/.exec(folder);
    if (!numbered) continue;
    const status = statuses.get(folder) ?? unregistered;
    if (selected && !selected.has(status)) continue;
    const specPath = join(specsDir, folder, 'spec.md');
    if (!existsSync(specPath) || !statSync(specPath).isFile()) continue;

    let title = numbered[2].replaceAll('-', ' ');
    const lines = readFileSync(specPath, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
    for (const heading of markdownHeadings(lines)) {
      if (heading.level === 1 && heading.title) {
        title = heading.title;
        break;
      }
    }
    specs.push({ number: numbered[1], title, status });
  }
  return specs;
}

export interface ReadSpecOptions {
  root: string;
  specId: string;
  /** Return only the smoke section of `spec.md`. */
  smoke?: boolean;
  fileTree?: boolean;
  /** Return the original YAML without rendering the tree or reading annotations. */
  fileTreeYaml?: boolean;
  historyOnly?: boolean;
  language?: MessageLanguage;
}

export interface ReadSpecResult {
  specId: string;
  /** Repository-relative path of the spec. */
  path: string;
  content: string;
}

/** Resolves a spec by folder name or number and reads its spec or file tree. */
export function readSpec(options: ReadSpecOptions): ReadSpecResult {
  const t = messages(options.language);
  const ws = resolveWorkspace(options.root, t);
  if (options.fileTree || options.fileTreeYaml) {
    const tree = resolveSpecFileTree(ws, options.specId, t, options.fileTreeYaml);
    const { specId, path } = tree;
    if (options.fileTreeYaml) return { specId, path, content: readFileSync(tree.absolute, 'utf8') };
    if (!tree.exists) throw new UsageError(t.fileTreeNotFound(tree.path));
    if (tree.legacy) {
      return { specId, path, content: selectDocumentContent(readFileSync(tree.absolute, 'utf8'), options.historyOnly) };
    }
    const { absolute } = resolveSpecFile(ws, specId, ws.layout.fileTreeAnnotations, t);
    const annotations = existsSync(absolute)
      ? selectDocumentContent(readFileSync(absolute, 'utf8'), options.historyOnly)
      : undefined;
    if (options.historyOnly) return { specId, path, content: annotations ?? '' };
    const content = formatYamlFileTree(readYamlFileTree(ws, tree, t), options.language === 'pt', annotations);
    return { specId, path, content };
  }
  const { specId, path, absolute } = resolveSpecFile(ws, options.specId, 'spec.md', t);
  if (!existsSync(absolute)) {
    throw new UsageError(t.specNotFound(path));
  }
  const content = selectDocumentContent(readFileSync(absolute, 'utf8'), options.historyOnly);
  if (!options.smoke) return { specId, path, content };
  const smoke = extractSmokeSection(content);
  if (smoke === undefined) throw new UsageError(t.noSmokeSection(path));
  return { specId, path, content: smoke };
}
