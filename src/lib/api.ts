import { API_URL } from "./env";
import type { ApiErrorBody } from "@/types/api";

/**
 * Erro tipado para respostas não-OK da API.
 * Lê o formato { error: { code, message, details } } do backend.
 */
export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type Method = "GET" | "POST" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: Method;
  /** JSON body (objeto) — será serializado. */
  body?: unknown;
  /** Token JWT, se não passar tenta ler do auth-store. */
  token?: string;
  /** Query params — valores undefined/null/'' são ignorados. */
  query?: Record<string, string | number | boolean | undefined | null>;
  /** Cabeçalhos extras. */
  headers?: Record<string, string>;
  /** Sinal de cancelamento. */
  signal?: AbortSignal;
  /** Cache do fetch do Next, default 'no-store' p/ dados dinâmicos. */
  cache?: RequestCache;
}

function buildQuery(
  query?: RequestOptions["query"],
): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.append(key, String(value));
  }
  const str = params.toString();
  return str ? `?${str}` : "";
}

/**
 * Lê o token JWT do localStorage (zustand persist) sem importar o store —
 * evita ciclo entre store ↔ api.
 */
function readPersistedToken(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem("qashop-auth");
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as {
      state?: { token?: string | null };
    };
    return parsed?.state?.token ?? undefined;
  } catch {
    return undefined;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = "GET",
    body,
    token,
    query,
    headers = {},
    signal,
    cache = "no-store",
  } = options;

  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}${buildQuery(query)}`;

  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };
  if (body !== undefined) {
    finalHeaders["Content-Type"] = "application/json";
  }
  const effectiveToken = token ?? readPersistedToken();
  if (effectiveToken) {
    finalHeaders["Authorization"] = `Bearer ${effectiveToken}`;
  }

  const response = await fetch(url, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
    cache,
  });

  // 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const errBody = payload as Partial<ApiErrorBody> | string | null;
    if (
      errBody &&
      typeof errBody === "object" &&
      "error" in errBody &&
      errBody.error
    ) {
      throw new ApiError(
        response.status,
        errBody.error.code ?? "UNKNOWN_ERROR",
        errBody.error.message ?? "Erro desconhecido",
        errBody.error.details,
      );
    }
    throw new ApiError(
      response.status,
      "HTTP_ERROR",
      typeof errBody === "string" && errBody
        ? errBody
        : `HTTP ${response.status}`,
    );
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "POST", body }),
  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(
    path: string,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "DELETE" }),
};
