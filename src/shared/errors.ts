export type ErrorCategory =
  | "semantic"
  | "validation"
  | "authorization"
  | "conflict"
  | "not_found"
  | "technical";

export abstract class DomainError {
  abstract readonly category: ErrorCategory;
  abstract readonly code: string;
  abstract readonly message: string;
  readonly context?: Record<string, unknown>;

  constructor(context?: Record<string, unknown>) {
    this.context = context;
  }

  toJSON(): {
    category: ErrorCategory;
    code: string;
    message: string;
    context?: Record<string, unknown>;
  } {
    return {
      category: this.category,
      code: this.code,
      message: this.message,
      ...(this.context ? { context: this.context } : {}),
    };
  }
}

export class ValidationError extends DomainError {
  readonly category = "validation" as const;
  readonly code: string;
  readonly message: string;

  constructor(
    code: string,
    message: string,
    context?: Record<string, unknown>,
  ) {
    super(context);
    this.code = code;
    this.message = message;
  }
}

export class AuthorizationError extends DomainError {
  readonly category = "authorization" as const;
  readonly code: string;
  readonly message: string;

  constructor(
    code: string,
    message: string,
    context?: Record<string, unknown>,
  ) {
    super(context);
    this.code = code;
    this.message = message;
  }
}

export class ConflictError extends DomainError {
  readonly category = "conflict" as const;
  readonly code: string;
  readonly message: string;

  constructor(
    code: string,
    message: string,
    context?: Record<string, unknown>,
  ) {
    super(context);
    this.code = code;
    this.message = message;
  }
}

export class NotFoundError extends DomainError {
  readonly category = "not_found" as const;
  readonly code: string;
  readonly message: string;

  constructor(
    code: string,
    message: string,
    context?: Record<string, unknown>,
  ) {
    super(context);
    this.code = code;
    this.message = message;
  }
}

export class TechnicalError extends DomainError {
  readonly category = "technical" as const;
  readonly code: string;
  readonly message: string;
  readonly cause?: unknown;

  constructor(
    code: string,
    message: string,
    options?: { cause?: unknown; context?: Record<string, unknown> },
  ) {
    super(options?.context);
    this.code = code;
    this.message = message;
    this.cause = options?.cause;
  }
}

export class SemanticOutcomeError extends DomainError {
  readonly category = "semantic" as const;
  readonly code: string;
  readonly message: string;

  constructor(
    code: string,
    message: string,
    context?: Record<string, unknown>,
  ) {
    super(context);
    this.code = code;
    this.message = message;
  }
}
