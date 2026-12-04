import { parseDocument } from 'yaml';

const OPERATIONS = ['add', 'modify', 'delete'] as const;
type Operation = (typeof OPERATIONS)[number];

interface PlannedFile {
  path: string;
  operation: Operation;
  context?: string;
  /** Embedded annotation from an older YAML blueprint. */
  responsibility?: string;
}

interface Coverage {
  production: string[];
  verification: string[];
}

interface FileTree {
  files: PlannedFile[];
  coverage: Record<string, Coverage>;
  structuralDecisions: string[];
}

function mapping(value: unknown, label: string, fields?: readonly string[]): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be a mapping`);
  }
  if (fields) {
    const unknown = Object.keys(value).find((key) => !fields.includes(key));
    if (unknown !== undefined) throw new Error(`${label} has an unknown field: ${unknown}`);
  }
  return value as Record<string, unknown>;
}

function strings(value: unknown, label: string): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || !item.trim())) {
    throw new Error(`${label} must be a list of non-empty strings`);
  }
  return value;
}

function optionalText(value: unknown, label: string): string | undefined {
  if (value === undefined) return;
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} must be a non-empty string`);
  return value;
}

function repositoryPath(value: unknown, label: string): string {
  if (
    typeof value !== 'string' || !value.trim() || /^[a-z]:/i.test(value) || /[\\\x00-\x1f\x7f]/.test(value) ||
    value.split('/').some((segment) => !segment || segment === '.' || segment === '..')
  ) {
    throw new Error(`${label} must be a repository-relative file path with forward slashes (quote YAML scalars if needed)`);
  }
  return value;
}

export function parseYamlFileTree(content: string): FileTree {
  const document = parseDocument(content);
  const problem = document.errors[0] ?? document.warnings[0];
  if (problem) throw problem;
  const tree = mapping(document.toJS(), 'File tree', ['version', 'files', 'coverage', 'structuralDecisions']);
  if (tree.version !== 1) throw new Error('File tree version must be 1');
  if (!Array.isArray(tree.files)) throw new Error('files must be a list');

  const paths = new Set<string>();
  const files = tree.files.map((entry, index): PlannedFile => {
    const label = `files[${index}]`;
    const file = mapping(entry, label, ['path', 'operation', 'context', 'responsibility']);
    const path = repositoryPath(file.path, `${label}.path`);
    if (paths.has(path)) throw new Error(`Duplicate file path: ${path}`);
    paths.add(path);
    const operation = OPERATIONS.find((item) => item === file.operation);
    if (!operation) throw new Error(`${label}.operation for ${path} must be add, modify, or delete`);
    return {
      path,
      operation,
      context: optionalText(file.context, `${label}.context`),
      responsibility: optionalText(file.responsibility, `${label}.responsibility`),
    };
  });

  const coverage = Object.fromEntries(
    Object.entries(mapping(tree.coverage === undefined ? {} : tree.coverage, 'coverage')).map(([id, entry]) => {
      if (!/^(?:AC|CA)-\d+$/.test(id)) throw new Error(`Invalid acceptance criterion ID: ${id}`);
      const label = `coverage.${id}`;
      const item = mapping(entry, label, ['production', 'verification']);
      const production = item.production === undefined ? [] : strings(item.production, `${label}.production`);
      return [id, {
        production: production.map((path) => repositoryPath(path, `${label}.production`)),
        verification: strings(item.verification, `${label}.verification`),
      }];
    }),
  );
  const structuralDecisions = tree.structuralDecisions === undefined
    ? []
    : strings(tree.structuralDecisions, 'structuralDecisions');
  return { files, coverage, structuralDecisions };
}

interface Directory {
  directories: Map<string, Directory>;
  files: PlannedFile[];
}

export function formatYamlFileTree(tree: FileTree, portuguese: boolean, annotations?: string): string {
  const labels = portuguese
    ? {
        title: 'Árvore de arquivos da implementação', tree: 'Árvore', responsibilities: 'Responsabilidades dos arquivos',
        coverage: 'Cobertura dos critérios de aceitação', decisions: 'Decisões estruturais',
        add: 'adicionar', modify: 'modificar', delete: 'excluir',
      }
    : {
        title: 'Implementation File Tree', tree: 'Tree', responsibilities: 'File Responsibilities',
        coverage: 'Acceptance Criteria Coverage', decisions: 'Structural Decisions',
        add: 'add', modify: 'modify', delete: 'delete',
      };
  const root: Directory = { directories: new Map(), files: [] };
  for (const file of tree.files) {
    const segments = file.path.split('/');
    const name = segments.pop()!;
    let parent = root;
    for (const segment of segments) {
      let child = parent.directories.get(segment);
      if (!child) {
        child = { directories: new Map(), files: [] };
        parent.directories.set(segment, child);
      }
      parent = child;
    }
    parent.files.push({ ...file, path: name });
  }
  const lines = [`# ${labels.title}`, '', `## ${labels.tree}`, '', '```text', './'];
  const render = (directory: Directory, prefix: string) => {
    const entries = [
      ...[...directory.directories].map(([name, child]) => ({ label: `${name}/`, child })),
      ...directory.files.map(({ path, operation, context }) => {
        const summary = context?.trim().replace(/\s*\r?\n\s*/g, ' ');
        const suffix = summary ? ` — ${summary}` : '';
        return { label: `${path}  # ${labels[operation]}${suffix}`, child: undefined };
      }),
    ];
    entries.forEach(({ label, child }, index) => {
      const last = index === entries.length - 1;
      lines.push(`${prefix}${last ? '└──' : '├──'} ${label}`);
      if (child) render(child, prefix + (last ? '    ' : '│   '));
    });
  };
  render(root, '');
  lines.push('```');
  if (annotations !== undefined) {
    if (annotations.trim()) lines.push('', annotations.trimEnd());
    return lines.join('\n') + '\n';
  }
  // Older YAML blueprints can still supply their annotations inline.
  const section = (heading: string, items: string[]) => {
    if (items.length) lines.push('', `## ${heading}`, '', ...items.map((item) => `- ${item.replace(/\n/g, '\n  ')}`));
  };
  section(labels.responsibilities, tree.files.flatMap(({ path, responsibility }) =>
    responsibility ? [`${path}: ${responsibility.trimEnd()}`] : []));
  section(labels.coverage, Object.entries(tree.coverage).map(([id, { production, verification }]) =>
    `${id}: ${[production.join(', '), verification.join(', ')].filter(Boolean).join('; ')}`));
  section(labels.decisions, tree.structuralDecisions.map((decision) => decision.trimEnd()));
  return lines.join('\n') + '\n';
}
