export class UnauthorizedSheetError extends Error {
  readonly status = 401;
  constructor(message = 'Google oturumunuzun süresi doldu (401).') {
    super(message);
    this.name = 'UnauthorizedSheetError';
  }
}

export function isUnauthorizedSheetError(err: unknown): boolean {
  return (
    err instanceof UnauthorizedSheetError ||
    (typeof err === 'object' && err !== null && (err as { status?: number }).status === 401)
  );
}

