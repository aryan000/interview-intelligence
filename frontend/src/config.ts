export type BackendConfig = {
  apiBase: string | null;
  wsBase: string | null;
  message: string | null;
};

const LOCAL_API = "http://127.0.0.1:8000/api/v1";

function isLoopback(hostname: string): boolean {
  return ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
}

/** Resolve once at startup. Never silently target local services from a hosted UI. */
export function resolveBackendConfig(
  location: Pick<Location, "hostname" | "protocol">,
  configuredUrl?: string,
): BackendConfig {
  const local = isLoopback(location.hostname);
  const raw = configuredUrl?.trim() || (local ? LOCAL_API : "");
  if (!raw) {
    return {
      apiBase: null,
      wsBase: null,
      message: "The cloud frontend is ready, but the cloud backend is not connected yet. Your interviews remain in your local workspace.",
    };
  }

  try {
    const url = new URL(raw);
    const supported = url.protocol === "https:" ||
      (local && isLoopback(url.hostname) && url.protocol === "http:" &&
        location.protocol === "http:");
    if (!supported || (!local && isLoopback(url.hostname)) ||
        url.username || url.password || url.search || url.hash ||
        url.pathname.replace(/\/+$/, "") !== "/api/v1") {
      throw new Error("Invalid API endpoint");
    }
    const apiBase = url.href.replace(/\/+$/, "");
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    return { apiBase, wsBase: url.href.replace(/\/+$/, ""), message: null };
  } catch {
    return {
      apiBase: null,
      wsBase: null,
      message: "Invalid backend configuration. Set VITE_API_BASE_URL to an absolute API URL ending in /api/v1 (HTTPS for hosted deployments).",
    };
  }
}
