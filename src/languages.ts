import { UsageError } from './providers.js';

export type LanguageId = 'en' | 'pt';

export function fileTreeNames(layout: WorkspaceLayout): [string, string, string] {
  return [layout.fileTree, layout.fileTree.replace(/\.yaml$/, '.yml'), layout.legacyFileTree];
}

export interface SpecManifestLayout {
  fileName: string;
  version: string;
  specs: string;
  id: string;
  status: string;
  completionInspection: string;
  baseCommit: string;
  statuses: readonly [string, string, string, string];
}

/** Names the skills of a language use inside the workspace. Every language shares the same keys so paths can be migrated. */
export interface WorkspaceLayout {
  dir: string;
  codingPractices: string;
  generalGuidelines: string;
  architecture: string;
  specs: string;
  specManifest: SpecManifestLayout;
  /** Folder with one approved metric definition per file. */
  metrics: string;
  /** Name the metrics folder had in 0.4.0, renamed to `metrics` on install. */
  legacyMetrics: string;
  /** Single-file tooling contract of earlier versions, split into `metrics` by the setup skill. */
  legacyTooling: string;
  /** Product directives folder up to 0.4.2; the spec is now the source of truth for the product, so skills no longer read it. */
  legacyProductDirectives: string;
  /** Folder with the scripts and settings a tooling template generates to measure its metrics. */
  measurement: string;
  /** Folder with the project-wide reports; up to 0.7.15 they sat at the workspace root. */
  reports: string;
  /** File names inside `reports`. */
  qualityReport: string;
  complianceReport: string;
  /** Canonical YAML name inside each spec folder. */
  fileTree: string;
  fileTreeAnnotations: string;
  legacyFileTree: string;
  inspections: string;
  /** Prefix of `<inspections>/<inspection>NNN.md`. */
  inspection: string;
  /** Metadata line prefixes of contract documents, translated when the workspace changes language. */
  labels: {
    proposed: string;
    approved: string;
    createdBy: string;
    createdOn: string;
    appliesTo: string;
    approvalHistory: string;
    revisionHistory: string;
    approvedBy: string;
    approvedOn: string;
    approvalContext: string;
  };
}

export interface Language {
  displayName: string;
  setupSkill: string;
  prescribeSkill: string;
  workspace: WorkspaceLayout;
}

export const LANGUAGES: Record<LanguageId, Language> = {
  en: {
    displayName: 'English',
    setupSkill: 'myspec-setup',
    prescribeSkill: 'myspec-prescribe',
    workspace: {
      dir: 'my-specs',
      codingPractices: 'coding-practices',
      generalGuidelines: 'general-guidelines',
      architecture: 'architecture',
      specs: 'specs',
      specManifest: {
        fileName: 'manifest.json', version: 'version', specs: 'specs', id: 'id', status: 'status',
        completionInspection: 'completionInspection', baseCommit: 'baseCommit', statuses: ['proposed', 'active', 'finished', 'discarded'],
      },
      metrics: 'metrics',
      legacyMetrics: 'tooling',
      legacyTooling: 'tooling.md',
      legacyProductDirectives: 'product-directives',
      measurement: 'measurement',
      reports: 'reports',
      qualityReport: 'quality-report.md',
      complianceReport: 'compliance-report.md',
      fileTree: 'file-tree.yaml',
      fileTreeAnnotations: 'file-tree-annotations.md',
      legacyFileTree: 'file-tree.md',
      inspections: 'inspections',
      inspection: 'inspection-',
      labels: {
        proposed: 'Status: Proposed',
        approved: 'Status: Approved',
        createdBy: 'Created by:',
        createdOn: 'Created on:',
        appliesTo: 'Applies to:',
        approvalHistory: '## Approval History',
        revisionHistory: '## Revision History',
        approvedBy: '- Approved by:',
        approvedOn: '- Approved on:',
        approvalContext: '- Approval context:',
      },
    },
  },
  pt: {
    displayName: 'Português',
    setupSkill: 'myspec-configurar',
    prescribeSkill: 'myspec-prescrever',
    workspace: {
      dir: 'minhas-specs',
      codingPractices: 'praticas-de-codigo',
      generalGuidelines: 'orientacoes-gerais',
      architecture: 'arquitetura',
      specs: 'specs',
      specManifest: {
        fileName: 'manifesto.json', version: 'versao', specs: 'especificacoes', id: 'identificador', status: 'situacao',
        completionInspection: 'inspecaoDeConclusao', baseCommit: 'commitBase', statuses: ['proposta', 'ativa', 'finalizada', 'descartada'],
      },
      metrics: 'metricas',
      legacyMetrics: 'ferramentas',
      legacyTooling: 'ferramentas.md',
      legacyProductDirectives: 'diretrizes-de-produto',
      measurement: 'medicao',
      reports: 'relatorios',
      qualityReport: 'relatorio-de-qualidade.md',
      complianceReport: 'relatorio-de-conformidade.md',
      fileTree: 'arvore-de-arquivos.yaml',
      fileTreeAnnotations: 'anotacoes-da-arvore-de-arquivos.md',
      legacyFileTree: 'arvore-de-arquivos.md',
      inspections: 'inspecoes',
      inspection: 'inspecao-',
      labels: {
        proposed: 'Status: Proposto',
        approved: 'Status: Aprovado',
        createdBy: 'Criado por:',
        createdOn: 'Criado em:',
        appliesTo: 'Aplica-se a:',
        approvalHistory: '## Histórico de aprovação',
        revisionHistory: '## Histórico de revisões',
        approvedBy: '- Aprovado por:',
        approvedOn: '- Aprovado em:',
        approvalContext: '- Contexto da aprovação:',
      },
    },
  },
};

const ALIASES: Record<string, LanguageId> = {
  en: 'en',
  eng: 'en',
  english: 'en',
  'en-us': 'en',
  'en-gb': 'en',
  pt: 'pt',
  por: 'pt',
  'pt-br': 'pt',
  'pt-pt': 'pt',
  ptbr: 'pt',
  portugues: 'pt',
  português: 'pt',
  portuguese: 'pt',
};

export function parseLanguage(value: string): LanguageId {
  const id = ALIASES[value.trim().toLowerCase()];
  if (!id) {
    throw new UsageError(`Unknown language "${value}". Supported languages: en (eng), pt.`);
  }
  return id;
}
