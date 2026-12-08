export type ServerCheckResult =
  | { ok: true; status: number; elapsedMs: number }
  | { ok: false; message: string; elapsedMs: number };

export async function checkFhirServer(baseUrl: string): Promise<ServerCheckResult> {
  const startedAt = performance.now();
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${baseUrl}/metadata`, {
      method: "GET",
      headers: { Accept: "application/fhir+json, application/json" },
      signal: controller.signal,
    });
    const elapsedMs = Math.round(performance.now() - startedAt);
    if (!response.ok) {
      return { ok: false, message: `FHIR metadata endpoint returned HTTP ${response.status}.`, elapsedMs };
    }
    return { ok: true, status: response.status, elapsedMs };
  } catch (error) {
    const message = error instanceof DOMException && error.name === "AbortError"
      ? "FHIR server check timed out after 8 seconds."
      : "Could not reach the FHIR server. Check that it is running and allows this app through CORS.";
    return { ok: false, message, elapsedMs: Math.round(performance.now() - startedAt) };
  } finally {
    window.clearTimeout(timeout);
  }
}