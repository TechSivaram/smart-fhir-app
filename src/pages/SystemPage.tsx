import { useState } from "react";
import { Database, RefreshCw } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { appConfig } from "../config/appConfig";
import {
  checkFhirServer,
  type ServerCheckResult,
} from "../services/fhirHealthService";

export default function SystemPage() {
  const [check, setCheck] = useState<ServerCheckResult | null>(null);
  const [checking, setChecking] = useState(false);

  async function runCheck() {
    setChecking(true);
    setCheck(null);
    try {
      setCheck(await checkFhirServer(appConfig.fhirBaseUrl));
    } finally {
      setChecking(false);
    }
  }

  return (
    <>
      <PageHeader
        title="System settings"
        description="Manage and verify AroVista's connection to the configured FHIR server."
      />
      <div className="section-heading server-heading">
        <div>
          <h2>FHIR server connection</h2>
          <p>Check that AroConnex exposes its FHIR metadata endpoint.</p>
        </div>
      </div>
      <section className="server-panel">
        <div className="server-main">
          <div className="server-icon">
            <Database size={19} />
          </div>
          <div className="server-info">
            <strong>AroConnex FHIR API</strong>
            <span>{appConfig.fhirBaseUrl}</span>
          </div>
        </div>
        <button
          className="button button-secondary"
          onClick={runCheck}
          disabled={checking}
        >
          <RefreshCw size={15} className={checking ? "spin" : ""} />
          {checking ? "Checking..." : "Check connection"}
        </button>
      </section>
      {check && (
        <div
          className={`check-result ${check.ok ? "success" : "failure"}`}
          role="status"
        >
          <span className="result-dot" />
          <div>
            <strong>
              {check.ok
                ? `FHIR endpoint responded (HTTP ${check.status})`
                : "FHIR connection check failed"}
            </strong>
            <p>
              {check.ok
                ? `Response received in ${check.elapsedMs} ms. This confirms endpoint reachability, not SMART authorization readiness.`
                : check.message}
            </p>
          </div>
        </div>
      )}
      <section className="config-strip system-config-strip">
        <div>
          <span className="config-label">FHIR server base URL</span>
          <code>{appConfig.fhirBaseUrl}</code>
        </div>
        <div>
          <span className="config-label">SMART client ID</span>
          <code>{appConfig.clientId}</code>
        </div>
        <div>
          <span className="config-label">Redirect URI</span>
          <code>{appConfig.redirectUri}</code>
        </div>
      </section>
    </>
  );
}
