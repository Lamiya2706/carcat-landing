import { z } from "zod";

/** Languages the API understands in Accept-Language. Anything else is treated as az. */
export type ApiLang = "az" | "en" | "ru";

/** The error body every CarCat Business endpoint answers with. */
const errorBodySchema = z.object({
  error: z.string(),
  message: z.string().nullish(),
  status: z.number().nullish(),
  lockedUntil: z.string().nullish(),
  remainingSeconds: z.number().nullish(),
  retryAfter: z.number().nullish(),
});

/** The server answered with an error body (or with something that is not the expected shape). */
export class ApiError extends Error {
  constructor(
    /** The API's error code, e.g. OTP_INCORRECT. UNEXPECTED_RESPONSE when the body could not be read. */
    readonly code: string,
    readonly status: number,
    message: string,
    /** Seconds until a lock or cooldown ends, on 429 answers. */
    readonly remainingSeconds?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** The request never got an answer: offline, DNS, or blocked by the browser (CORS). */
export class NetworkError extends Error {
  constructor(readonly reason?: unknown) {
    super("Network request failed");
    this.name = "NetworkError";
  }
}

type Query = Record<string, string | undefined>;

export type RequestOptions<T> = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  query?: Query;
  body?: unknown;
  lang?: ApiLang;
  /** Sent as "Authorization: Bearer <token>". */
  token?: string;
  /** Any other request headers, e.g. phoneNumber for the car API. */
  headers?: Record<string, string>;
  /** Shape of a successful answer; the result is parsed with it. */
  schema: z.ZodType<T>;
};

export type HttpClient = <T>(path: string, options: RequestOptions<T>) => Promise<T>;

/** Options of a request whose answer is a file (an image), not JSON. */
export type BlobRequestOptions = Omit<RequestOptions<unknown>, "schema">;

/** Fetches a file (e.g. a photo) and answers with its bytes. Errors are the API's JSON error bodies. */
export type BlobClient = (path: string, options?: BlobRequestOptions) => Promise<Blob>;

type Send = (path: string, options: BlobRequestOptions, accept: string) => Promise<Response>;

/** Builds and sends one request; throws ApiError for error answers and NetworkError when there is no answer. */
function createSender(baseUrl: string, fetchImpl: typeof fetch): Send {
  return async (path, { method = "GET", query, body, lang, token, headers: extra }, accept) => {
    const url = new URL(baseUrl + path);
    for (const [key, value] of Object.entries(query ?? {})) if (value !== undefined) url.searchParams.set(key, value);

    const headers: Record<string, string> = { Accept: accept, ...extra };
    // a FormData body sets its own multipart Content-Type (with the boundary)
    const isForm = typeof FormData !== "undefined" && body instanceof FormData;
    if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
    if (lang) headers["Accept-Language"] = lang;
    if (token) headers.Authorization = `Bearer ${token}`;

    let response: Response;
    try {
      response = await fetchImpl(url.toString(), { method, headers, body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body) });
    } catch (cause) {
      throw new NetworkError(cause);
    }
    if (!response.ok) {
      const data: unknown = await response.json().catch(() => undefined);
      const parsed = errorBodySchema.safeParse(data);
      if (!parsed.success) throw new ApiError("UNEXPECTED_RESPONSE", response.status, `HTTP ${response.status}`);
      const { error, message, remainingSeconds, retryAfter } = parsed.data;
      throw new ApiError(error, response.status, message ?? error, remainingSeconds ?? retryAfter ?? undefined);
    }
    return response;
  };
}

/** A small JSON client for one API base URL. `fetchImpl` is swappable for tests. */
export function createHttpClient(baseUrl: string, fetchImpl: typeof fetch = (...args) => fetch(...args)): HttpClient {
  const send = createSender(baseUrl, fetchImpl);
  return async (path, { schema, ...options }) => {
    const response = await send(path, options, "application/json");
    const data: unknown = await response.json().catch(() => undefined);
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new ApiError("UNEXPECTED_RESPONSE", response.status, "The server answered in an unexpected format.");
    return parsed.data;
  };
}

/** Like createHttpClient, for answers that are files. */
export function createBlobClient(baseUrl: string, fetchImpl: typeof fetch = (...args) => fetch(...args)): BlobClient {
  const send = createSender(baseUrl, fetchImpl);
  return async (path, options = {}) => (await send(path, options, "image/*, application/json")).blob();
}
