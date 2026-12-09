import { BASE_URL } from "../components/events/constants";

export const AUTH_TOKEN_KEY = "token";
export const ACTIVE_ORG_STORAGE_KEY = "activeOrganizationId";
const LEGACY_USER_STORAGE_KEY = "user";

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export function subscribeUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function notifyUnauthorized(): void {
  unauthorizedListeners.forEach((listener) => {
    listener();
  });
}

export function getAuthToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function getStoredActiveOrganizationId(): string | null {
  return localStorage.getItem(ACTIVE_ORG_STORAGE_KEY);
}

export function setStoredActiveOrganizationId(organizationId: string | null): void {
  if (organizationId) {
    localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, organizationId);
  } else {
    localStorage.removeItem(ACTIVE_ORG_STORAGE_KEY);
  }
}

export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(ACTIVE_ORG_STORAGE_KEY);
  localStorage.removeItem(LEGACY_USER_STORAGE_KEY);
}

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;
  readonly details?: unknown;

  constructor(
    status: number,
    message: string,
    fieldErrors?: Record<string, string>,
    details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.details = details;
  }
}

const DEFAULT_STATUS_MESSAGES: Record<number, string> = {
  400: "Invalid request. Please check the fields and try again.",
  401: "Your session has expired or your credentials are invalid.",
  403: "You do not have permission to perform this action.",
  409: "This resource already exists or conflicts with current state.",
};

function extractFieldErrors(rawErrors: unknown): Record<string, string> | undefined {
  if (!rawErrors) return undefined;

  if (Array.isArray(rawErrors)) {
    const mapped: Record<string, string> = {};
    for (const item of rawErrors) {
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const field =
          (typeof record.field === "string" && record.field) ||
          (typeof record.path === "string" && record.path) ||
          (typeof record.param === "string" && record.param);
        const msg =
          (typeof record.message === "string" && record.message) ||
          (typeof record.msg === "string" && record.msg);
        if (field && msg) {
          mapped[field] = msg;
        }
      }
    }
    return Object.keys(mapped).length > 0 ? mapped : undefined;
  }

  if (typeof rawErrors === "object") {
    const mapped: Record<string, string> = {};
    for (const [key, value] of Object.entries(rawErrors as Record<string, unknown>)) {
      if (typeof value === "string") {
        mapped[key] = value;
      } else if (Array.isArray(value) && typeof value[0] === "string") {
        mapped[key] = value[0];
      }
    }
    return Object.keys(mapped).length > 0 ? mapped : undefined;
  }

  return undefined;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let payload: unknown = null;
  try {
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      payload = await response.json();
    } else {
      const text = await response.text();
      payload = text ? { message: text } : null;
    }
  } catch {
    payload = null;
  }

  const record =
    payload && typeof payload === "object" ? (payload as Record<string, unknown>) : null;

  const message =
    (record && typeof record.message === "string" && record.message) ||
    (record && typeof record.error === "string" && record.error) ||
    DEFAULT_STATUS_MESSAGES[response.status] ||
    response.statusText ||
    "Request failed";

  const fieldErrors = record ? extractFieldErrors(record.errors) : undefined;

  return new ApiError(response.status, message, fieldErrors, payload);
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  organizationId?: string | null;
  skipAuth?: boolean;
  skipOrgHeader?: boolean;
  skipUnauthorizedHandler?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    body,
    headers: customHeaders,
    organizationId,
    skipAuth = false,
    skipOrgHeader = false,
    skipUnauthorizedHandler = false,
    ...rest
  } = options;

  const headers = new Headers(customHeaders);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const token = getAuthToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  if (!skipAuth && !skipOrgHeader && !headers.has("x-organization-id")) {
    const resolvedOrgId = organizationId ?? getStoredActiveOrganizationId();
    if (resolvedOrgId) {
      headers.set("x-organization-id", resolvedOrgId);
    }
  }

  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;
  const response = await fetch(url, {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const apiError = await parseErrorResponse(response);
    if (response.status === 401 && !skipUnauthorizedHandler) {
      clearAuthSession();
      notifyUnauthorized();
    }
    throw apiError;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}
