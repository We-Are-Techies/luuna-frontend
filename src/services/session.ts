import { appConfig } from "@/config";

import type { AuthUser } from "./auth";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

let generation = 0;
let revision = 0;
let blocked = false;
let invalid = false;
let pending: Promise<AuthUser> | undefined;
let due = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let observer: ((user: AuthUser | null) => void) | undefined;
let inspecting: Promise<void> | undefined;

function schedule(ms: number) {
  clearTimeout(timer);
  due = Date.now() + ms;
  if (observer && !blocked && !invalid)
    timer = setTimeout(wake, Math.min(ms, 2147483647));
}

function wake() {
  if (blocked || invalid || !observer || document.visibilityState === "hidden")
    return;
  if (due === Infinity) return;
  if (due > Date.now()) {
    schedule(due - Date.now());
    return;
  }
  void checkSession().catch(() => {
    if (!invalid && !blocked) schedule(15000);
  });
}

function checkSession() {
  if (inspecting) return inspecting;
  const start = generation;
  const version = revision;
  inspecting = (async () => {
    const response = await fetch("/api/session", {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok)
      throw new ApiRequestError("Session check unavailable", 503);
    const { remainingMs, renewable } = await response.json();
    if (start !== generation || version !== revision || blocked || invalid)
      return;
    if (!renewable) {
      due = Infinity;
      clearTimeout(timer);
      return;
    }
    if (remainingMs > 1000 && due === 0) {
      schedule(Math.max(500, remainingMs - Math.min(30000, remainingMs / 5)));
      return;
    }
    await refreshSession();
  })().finally(() => {
    inspecting = undefined;
  });
  return inspecting;
}

export function watchSession(listener: (user: AuthUser | null) => void) {
  observer = listener;
  const visible = () => {
    if (document.visibilityState === "visible") wake();
  };
  window.addEventListener("focus", wake);
  document.addEventListener("visibilitychange", visible);
  wake();
  return () => {
    observer = undefined;
    clearTimeout(timer);
    window.removeEventListener("focus", wake);
    document.removeEventListener("visibilitychange", visible);
  };
}

export function sessionStarted() {
  generation++;
  blocked = false;
  invalid = false;
  due = 0;
  inspecting = undefined;
  wake();
}

export async function stopSession() {
  blocked = true;
  generation++;
  clearTimeout(timer);
  await pending?.catch(() => undefined);
}

export function refreshSession(): Promise<AuthUser> {
  if (blocked || invalid)
    return Promise.reject(new ApiRequestError("Session ended", 401));
  if (pending) return pending;
  const start = generation;
  pending = (async () => {
    const response = await fetch(
      appConfig.apiBaseUrl.replace(/\/$/, "") + "/auth/refresh",
      {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      },
    );
    if (blocked || start !== generation)
      throw new ApiRequestError("Session ended", 401);
    if (response.status === 401 || response.status === 403) {
      invalid = true;
      clearTimeout(timer);
      observer?.(null);
      throw new ApiRequestError("Session expired", 401);
    }
    if (!response.ok)
      throw new ApiRequestError("Session renewal temporarily unavailable", 503);
    const { data } = await response.json();
    if (!data?.user?.id)
      throw new ApiRequestError("Incomplete session response", 503);
    if (blocked || start !== generation)
      throw new ApiRequestError("Session ended", 401);
    revision++;
    const user: AuthUser = {
      ...data.user,
      permissions: data.permissions ?? [],
      menus: data.menus ?? [],
    };
    const ms = Number(data.accessLifetimeSeconds) * 1000;
    schedule(
      Number.isFinite(ms) && ms > 0
        ? Math.max(500, ms - Math.min(30000, ms / 5))
        : 60000,
    );
    observer?.(user);
    return user;
  })().finally(() => {
    pending = undefined;
  });
  return pending;
}

export async function hasActiveSession(signal?: AbortSignal): Promise<boolean> {
  const response = await fetch("/api/session", {
    cache: "no-store",
    ...(signal ? { signal } : {}),
  });
  if (!response.ok)
    throw new ApiRequestError("Session check unavailable", response.status);

  const status = (await response.json()) as {
    remainingMs?: unknown;
    renewable?: unknown;
  };
  if (
    typeof status.remainingMs !== "number" ||
    typeof status.renewable !== "boolean"
  )
    throw new ApiRequestError("Invalid session response", 503);

  if (blocked || invalid) return false;
  if (status.remainingMs > 0) return true;
  if (!status.renewable) return false;

  try {
    await refreshSession();
    return true;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) return false;
    throw error;
  }
}

export async function sessionFetch(url: string, init: RequestInit = {}) {
  const base = appConfig.apiBaseUrl.replace(/\/+$/, "");
  const path = url.slice(base.length).replace(/^\/+/, "/");
  const eligible =
    typeof window !== "undefined" &&
    url.startsWith(base + "/") &&
    !/^\/auth(?:\/|$)/.test(path) &&
    !(
      typeof ReadableStream !== "undefined" &&
      init.body instanceof ReadableStream
    ) &&
    !new Headers(init.headers).has("authorization");
  const start = generation;
  if (
    eligible &&
    !blocked &&
    !invalid &&
    /^\/(cart|wishlist)(?:[/?]|$)/.test(path) &&
    due <= Date.now()
  )
    await checkSession();
  if (start !== generation && eligible)
    throw new ApiRequestError("Session changed", 401);
  const version = revision;
  const send = () => fetch(url, { ...init, credentials: "include" });
  const response = await send();
  if (
    response.status !== 401 ||
    !eligible ||
    start !== generation ||
    blocked ||
    invalid ||
    init.signal?.aborted
  )
    return response;
  try {
    if (version === revision) await refreshSession();
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401)
      return response;
    throw error;
  }
  if (start !== generation || blocked || init.signal?.aborted) return response;
  return send();
}
