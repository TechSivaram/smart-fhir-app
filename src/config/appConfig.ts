function readRequired(name: string, value: string | undefined): string {
  const normalized = value?.trim();
  if (!normalized) {
    throw new Error(
      `Missing required environment variable: ${name}. Copy .env.example to .env and configure it.`,
    );
  }
  return normalized;
}

function readHttpUrl(name: string, value: string | undefined): string {
  const raw = readRequired(name, value);
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`${name} must be a valid absolute URL.`);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`${name} must use HTTP or HTTPS.`);
  }
  return parsed.toString().replace(/\/$/, "");
}

export const appConfig = {
  clientId: readRequired(
    "VITE_SMART_CLIENT_ID",
    import.meta.env.VITE_SMART_CLIENT_ID,
  ),
  redirectUri: readHttpUrl(
    "VITE_SMART_REDIRECT_URI",
    import.meta.env.VITE_SMART_REDIRECT_URI,
  ),
  fhirBaseUrl: readHttpUrl(
    "VITE_FHIR_BASE_URL",
    import.meta.env.VITE_FHIR_BASE_URL,
  ),
  // Use the exact application origin expected by the SMART app's
  // registered post-logout redirect URI (without an added trailing slash).
  postLogoutRedirectUri: import.meta.env.VITE_SMART_POST_LOGOUT_REDIRECT_URI
    ? new URL(
        readRequired(
          "VITE_SMART_POST_LOGOUT_REDIRECT_URI",
          import.meta.env.VITE_SMART_POST_LOGOUT_REDIRECT_URI,
        ),
      ).origin
    : new URL(
        readHttpUrl("VITE_SMART_REDIRECT_URI", import.meta.env.VITE_SMART_REDIRECT_URI),
      ).origin,
} as const;
