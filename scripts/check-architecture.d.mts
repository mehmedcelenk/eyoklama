export declare const WARN_LINES: number;
export declare const MAX_LINES: number;

export interface ArchitectureCheckResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  logs: string[];
}

export declare function countLines(text: string): number;
export declare function runArchitectureCheck(
  rootDir?: string,
  options?: { quiet?: boolean },
): ArchitectureCheckResult;
