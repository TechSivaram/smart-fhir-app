import { appConfig } from "../config/appConfig";

type SmartConfiguration = {
  authorization_endpoint?: string;
  token_endpoint?: string;
  code_challenge_methods_supported?: string[];
};

export type SmartTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in?: number;
  scope?: string;
  patient?: string;
  encounter?: string;
  id_token?: string;
  refresh_token?: string;
};

const STORAGE_KEY = "careview.smart.tokens";
const TRANSACTION_KEY = "careview.smart.transaction";
const CONTEXT_KEY = "careview.smart.launch-context";
let callbackInFlight: Promise<SmartTokenResponse> | null = null;

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function randomUrlSafe(bytes = 32): string {
  const value = new Uint8Array(bytes);
  crypto.getRandomValues(value);
  return base64Url(value);
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return base64Url(new Uint8Array(digest));
}

function smartConfigurationUrl(fhirBaseUrl: string): string {
  return `${fhirBaseUrl.replace(/\/+$/, "")}/.well-known/smart-configuration`;
}

function normalizeFhirIssuer(value: string): string {
  const url = new URL(value);
  if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    throw new Error("The EHR FHIR issuer must use HTTPS outside localhost.");
  }
  if (url.search || url.hash || url.username || url.password) {
    throw new Error("The EHR FHIR issuer must be a base URL without query, fragment, or credentials.");
  }
  return url.toString().replace(/\/$/, "");
}

async function readSmartConfiguration(fhirBaseUrl: string): Promise<SmartConfiguration> {
  const discoveryUrl = smartConfigurationUrl(fhirBaseUrl);
  const response = await fetch(discoveryUrl, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    throw new Error(`SMART discovery failed (HTTP ${response.status}) at ${discoveryUrl}.`);
  }
  return await response.json() as SmartConfiguration;
}

async function beginAuthorization(options: {
  fhirBaseUrl: string;
  scope: string;
  launchHandle?: string;
  launchMode: "standalone" | "ehr";
}): Promise<void> {
  const smart = await readSmartConfiguration(options.fhirBaseUrl);
  const authorizationEndpoint = requireHttpUrl(smart.authorization_endpoint, "authorization_endpoint");
  const tokenEndpoint = requireHttpUrl(smart.token_endpoint, "token_endpoint");
  if (!smart.code_challenge_methods_supported?.includes("S256")) {
    throw new Error("The SMART server does not advertise required PKCE S256 support.");
  }

  const state = randomUrlSafe();
  const verifier = randomUrlSafe(64);
  const challenge = await sha256(verifier);
  sessionStorage.setItem(TRANSACTION_KEY, JSON.stringify({
    state,
    verifier,
    redirectUri: appConfig.redirectUri,
    tokenEndpoint,
    fhirBaseUrl: options.fhirBaseUrl,
    launchMode: options.launchMode,
    launchHandle: options.launchHandle,
    startedAt: Date.now(),
  }));

  const authorizationUrl = new URL(authorizationEndpoint);
  const authorizationParams = new URLSearchParams({
    response_type: "code",
    client_id: appConfig.clientId,
    redirect_uri: appConfig.redirectUri,
    scope: options.scope,
    aud: options.fhirBaseUrl,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });
  if (options.launchHandle) authorizationParams.set("launch", options.launchHandle);
  authorizationUrl.search = authorizationParams.toString();
  window.location.assign(authorizationUrl.toString());
}

function requireHttpUrl(value: string | undefined, field: string): string {
  if (!value) throw new Error(`SMART discovery response is missing ${field}.`);
  const url = new URL(value);
  if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    throw new Error(`${field} must use HTTPS outside localhost.`);
  }
  return url.toString();
}

export async function startStandaloneLaunch(): Promise<void> {
  await beginAuthorization({
    fhirBaseUrl: appConfig.fhirBaseUrl,
    scope: "openid launch/patient user/Patient.rs patient/*.rs",
    launchMode: "standalone",
  });
}

/** Starts an EHR-initiated SMART launch from /launch?iss=...&launch=... */
export async function startEhrLaunch(iss: string, launchHandle: string): Promise<void> {
  const fhirBaseUrl = normalizeFhirIssuer(iss);
  const trustedFhirBaseUrl = normalizeFhirIssuer(appConfig.fhirBaseUrl);
  if (fhirBaseUrl !== trustedFhirBaseUrl) {
    throw new Error(`Untrusted FHIR issuer: ${fhirBaseUrl}. Configure this issuer before launching.`);
  }
  if (!launchHandle.trim() || launchHandle.length > 2048) {
    throw new Error("The EHR launch parameter is missing or invalid.");
  }
  await beginAuthorization({
    fhirBaseUrl,
    scope: "launch openid patient/*.rs",
    launchHandle,
    launchMode: "ehr",
  });
}

export function completeAuthorizationCallback(
  search: string,
): Promise<SmartTokenResponse> {
  if (callbackInFlight) return callbackInFlight;
  callbackInFlight = completeAuthorizationCallbackCore(search);
  return callbackInFlight;
}

async function completeAuthorizationCallbackCore(search: string): Promise<SmartTokenResponse> {
  const params = new URLSearchParams(search);
  const oauthError = params.get("error");
  if (oauthError) {
    throw new Error(params.get("error_description") || oauthError);
  }

  const code = params.get("code");
  const returnedState = params.get("state");
  if (!code || !returnedState) {
    throw new Error("The authorization response must contain both code and state.");
  }

  const rawTransaction = sessionStorage.getItem(TRANSACTION_KEY);
  if (!rawTransaction) {
    throw new Error("The SMART authorization transaction is missing or the browser session was cleared. Start again.");
  }

  const transaction = JSON.parse(rawTransaction) as {
    state: string;
    verifier: string;
    redirectUri: string;
    tokenEndpoint: string;
    fhirBaseUrl?: string;
    launchMode?: "standalone" | "ehr";
    launchHandle?: string;
    startedAt: number;
  };

  if (Date.now() - transaction.startedAt > 10 * 60 * 1000) {
    sessionStorage.removeItem(TRANSACTION_KEY);
    throw new Error("The SMART authorization request expired. Start again.");
  }
  if (returnedState !== transaction.state) {
    sessionStorage.removeItem(TRANSACTION_KEY);
    throw new Error("SMART state validation failed. The authorization response was rejected.");
  }

  const tokenResponse = await fetch(transaction.tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: transaction.redirectUri,
      client_id: appConfig.clientId,
      code_verifier: transaction.verifier,
    }),
  });

  const payload = await tokenResponse.json().catch(() => ({})) as SmartTokenResponse & {
    error?: string;
    error_description?: string;
  };

  if (!tokenResponse.ok) {
    throw new Error(payload.error_description || payload.error || `Token exchange failed (HTTP ${tokenResponse.status}).`);
  }
  if (!payload.access_token || payload.token_type?.toLowerCase() !== "bearer") {
    throw new Error("The token endpoint response did not contain a valid Bearer access token.");
  }

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  sessionStorage.setItem(CONTEXT_KEY, JSON.stringify({
    fhirBaseUrl: transaction.fhirBaseUrl ?? appConfig.fhirBaseUrl,
    launchMode: transaction.launchMode ?? "standalone",
    launchHandle: transaction.launchHandle,
    patientId: payload.patient,
    encounterId: payload.encounter,
  }));
  sessionStorage.removeItem(TRANSACTION_KEY);
  return payload;
}

export function getStoredSmartTokens(): SmartTokenResponse | null {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) as SmartTokenResponse : null;
}

export function getStoredLaunchContext(): {
  fhirBaseUrl: string;
  launchMode: "standalone" | "ehr";
  launchHandle?: string;
  patientId?: string;
  encounterId?: string;
} | null {
  const raw = sessionStorage.getItem(CONTEXT_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearSmartSession(): void {
  sessionStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(TRANSACTION_KEY);
  sessionStorage.removeItem(CONTEXT_KEY);
}
