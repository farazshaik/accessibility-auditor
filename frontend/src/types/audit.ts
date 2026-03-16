export type ImpactLevel = 'critical' | 'serious' | 'moderate' | 'minor';
export type WcagLevel = 'A' | 'AA' | 'AAA' | 'Best Practice';

export interface AffectedNode {
  html: string;
  failureSummary: string;
  target: string[];
}

export interface Violation {
  id: string;
  description: string;
  help: string;
  helpUrl: string;
  impact: ImpactLevel;
  tags: string[];
  wcagLevel: WcagLevel;
  affectedCount: number;
  nodes: AffectedNode[];
  howToFix: string[];
}

export interface AuditSummary {
  total: number;
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
  pageTitle: string;
  scannedUrl: string;
}

export interface AuditResult {
  summary: AuditSummary;
  violations: Violation[];
}

export type ScanStatus = 'idle' | 'scanning' | 'done' | 'error';
