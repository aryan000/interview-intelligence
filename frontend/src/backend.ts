import { resolveBackendConfig } from "./config";

export const backendConfig = resolveBackendConfig(
  window.location,
  import.meta.env.VITE_API_BASE_URL,
);

export function requireApiBase(): string {
  if (!backendConfig.apiBase) {
    throw new Error(backendConfig.message ?? "Backend unavailable.");
  }
  return backendConfig.apiBase;
}

export function requireWsBase(): string {
  if (!backendConfig.wsBase) {
    throw new Error(backendConfig.message ?? "Backend unavailable.");
  }
  return backendConfig.wsBase;
}
