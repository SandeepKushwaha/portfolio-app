/**
 * RFC 7807 Problem Details representation and client error mapping.
 * Conforms to RFC 7807, Spring Boot ProblemDetail, and contracts/openapi.yaml.
 */

export interface InvalidParam {
  name: string;
  reason: string;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
  requestId?: string;
  timestamp?: string;
  errors?: FieldError[];
  invalidParams?: InvalidParam[];
  [key: string]: unknown;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly title: string;
  public readonly detail?: string;
  public readonly code?: string;
  public readonly requestId?: string;
  public readonly timestamp?: string;
  public readonly errors?: FieldError[];
  public readonly invalidParams?: InvalidParam[];
  public readonly problemDetail?: ProblemDetail;

  constructor(status: number, message: string, problemDetail?: ProblemDetail) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.title = problemDetail?.title ?? message;
    this.detail = problemDetail?.detail;
    this.code = problemDetail?.code;
    this.requestId = problemDetail?.requestId;
    this.timestamp = problemDetail?.timestamp;
    this.errors = problemDetail?.errors;
    this.invalidParams = problemDetail?.invalidParams;
    this.problemDetail = problemDetail;

    // Maintain proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  get isServerError(): boolean {
    return this.status >= 500 && this.status < 600;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isConflict(): boolean {
    return this.status === 409;
  }
}

/**
 * Safely converts a failed HTTP Response into an ApiError.
 * Ensures internal database details or backend stack traces are not leaked into error messages.
 */
export async function toSafeApiError(response: Response): Promise<ApiError> {
  const status = response.status;
  const contentType = response.headers.get("content-type") ?? "";

  let problem: ProblemDetail | undefined;

  if (
    contentType.includes("application/problem+json") ||
    contentType.includes("application/json")
  ) {
    try {
      const data = await response.json();
      if (typeof data === "object" && data !== null) {
        problem = data as ProblemDetail;
      }
    } catch {
      // JSON parse failed; fall back to status text
    }
  }

  // Derive a safe user-facing message without internal stack traces
  const safeTitle = problem?.title || defaultTitleForStatus(status);
  let safeDetail = sanitizeDetail(problem?.detail);

  if (
    problem?.errors && Array.isArray(problem.errors) &&
    problem.errors.length > 0
  ) {
    const errorSummaries = problem.errors
      .filter((e) => e && e.field && e.message)
      .map((e) => `${e.field}: ${e.message}`)
      .join(", ");
    if (errorSummaries) {
      safeDetail = safeDetail
        ? `${safeDetail} (${errorSummaries})`
        : errorSummaries;
    }
  }

  const safeMessage = safeDetail ? `${safeTitle}: ${safeDetail}` : safeTitle;

  return new ApiError(status, safeMessage, {
    ...problem,
    title: safeTitle,
    detail: safeDetail,
  });
}

function defaultTitleForStatus(status: number): string {
  switch (status) {
    case 400:
      return "Bad Request";
    case 401:
      return "Authentication Required";
    case 403:
      return "Access Denied";
    case 404:
      return "Resource Not Found";
    case 409:
      return "Conflict";
    case 422:
      return "Unprocessable Entity";
    case 429:
      return "Too Many Requests";
    case 500:
      return "Internal Server Error";
    case 502:
      return "Bad Gateway";
    case 503:
      return "Service Unavailable";
    default:
      return status >= 500 ? "Server Error" : "Request Error";
  }
}

function sanitizeDetail(detail?: string): string | undefined {
  if (!detail) return undefined;
  // Strip stack trace lines or internal SQL diagnostics if any leaked
  if (
    detail.includes("Exception") ||
    detail.includes("org.springframework") ||
    detail.includes("SQLException") ||
    detail.includes("Hibernate")
  ) {
    return "An internal server error occurred.";
  }
  return detail.slice(0, 500);
}
