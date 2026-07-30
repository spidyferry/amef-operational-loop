# Error Semantics — ParkEase AMEF Reference Implementation

## Overview

ParkEase separates errors into five categories. Each category has a distinct semantic meaning and maps to a specific HTTP status. Technical failures are never converted to semantic outcomes.

## Error Categories

| Category      | HTTP Status | Domain Error Class     | Description                                                                                          |
| ------------- | ----------- | ---------------------- | ---------------------------------------------------------------------------------------------------- |
| semantic      | 422         | `SemanticOutcomeError` | Domain rule produced a defined non-success outcome (e.g., Not Qualified, Safe Abstention, No Update) |
| validation    | 400         | `ValidationError`      | Input failed schema or business rule validation                                                      |
| authorization | 403         | `AuthorizationError`   | Actor lacks permission for the operation                                                             |
| conflict      | 409         | `ConflictError`        | Concurrent or duplicate operation conflict                                                           |
| not_found     | 404         | `NotFoundError`        | Requested entity does not exist                                                                      |
| technical     | 500         | `TechnicalError`       | Infrastructure or unexpected failure                                                                 |

## Critical Rule: Technical Failure Is Not Semantic

A technical failure (database timeout, connection error, constraint violation) must **never** be converted to:

- "Not Qualified"
- "Safe Abstention"
- "No Update"
- Any Candidate State (S1, S2, S3, S4)

Technical failures surface as `TechnicalError` and return HTTP 500. The client sees a generic error message; the server log contains the full details.

## Error Class Hierarchy

```
DomainError (abstract)
├── SemanticOutcomeError   — category: "semantic"
├── ValidationError        — category: "validation"
├── AuthorizationError     — category: "authorization"
├── ConflictError          — category: "conflict"
├── NotFoundError          — category: "not_found"
└── TechnicalError         — category: "technical"
```

## API Error Mapping

The centralized error mapper (`mapErrorToHttp`) converts a `DomainError` to an `ErrorMapping`:

```typescript
interface ErrorMapping {
  httpStatus: number;
  publicCode: string;
  publicMessage: string;
}
```

On production, `TechnicalError` responses return a generic message ("Internal server error") without stack traces or internal paths. All other categories expose their code and message.

## Result Type

Domain operations return a `Result<T, E>` type rather than throwing:

```typescript
type Result<T, E = DomainError> =
  { ok: true; value: T } | { ok: false; error: E };
```

This forces explicit error handling at every layer and prevents silent swallowing of failures.
