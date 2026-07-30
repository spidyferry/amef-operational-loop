import type { DomainError, ErrorCategory } from "./errors";

export interface ErrorMapping {
  httpStatus: number;
  publicCode: string;
  publicMessage: string;
}

const categoryToHttp: Record<ErrorCategory, number> = {
  semantic: 422,
  validation: 400,
  authorization: 403,
  conflict: 409,
  not_found: 404,
  technical: 500,
};

export function mapErrorToHttp(error: DomainError): ErrorMapping {
  return {
    httpStatus: categoryToHttp[error.category],
    publicCode: error.code,
    publicMessage: error.message,
  };
}

export function isClientError(error: DomainError): boolean {
  return error.category !== "technical";
}

export function shouldExposeDetails(error: DomainError): boolean {
  return error.category !== "technical";
}
