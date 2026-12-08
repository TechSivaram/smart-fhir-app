import { useState } from "react";
import { Activity, ArrowUpRight, Database, FileText, RefreshCw, ShieldCheck, UserRound } from "lucide-react";
import { appConfig } from "../config/appConfig";
import { checkFhirServer, type ServerCheckResult } from "../services/fhirHealthService";
import { startStandaloneLaunch } from "../services/smartAuthorizationService";
import PageHeader from "../components/ui/PageHeader";
import InfoCard from "../components/ui/InfoCard";
import { Link } from "react-router-dom";

export default function OverviewPage() {
  const [check, setCheck] = useState<ServerCheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [launchError, setLaunchError] = useState<string | null>(null);

  async function runCheck() {
    setChecking(true);
    setCheck(null);
    try {
      setCheck(await checkFhirServer(appConfig.fhirBaseUrl));
    } finally {
      setChecking(false);
    }
  }

  async function launchStandalone() {
    setLaunching(true);
    setLaunchError(null);
    try {
      await startStandaloneLaunch();
    } catch (error) {
      setLaunchError(error instanceof Error ? error.message : "Unable to start SMART standalone authorization.");
      setLaunching(false);
    }
  }

  return (
    <>
      <PageHeader title="Clinical overview" description="Connect through your EHR launch or start a standalone SMART session." />
      <div className="welcome-panel">
        <div className="welcome-copy">
          <div className="welcome-kicker"><ShieldCheck size={15} /> SMART APP FOUNDATION</div>
          <h2>Your clinical data, connected.</h2>
          <p>CareView uses SMART authorization to access patient data through AroConnex, with permissions granted by the user's EHR.</p>
          <div className="welcome-actions">
            <button className="button button-primary" onClick={launchStandalone} disabled={launching}>
              {launching ? "Connecting..." : "Launch standalone"} <ArrowUpRight size={16} />
            </button>
            <span className="muted-inline">Authorize access through your EHR</span>
          </div>
          {launchError && <p className="launch-error" role="alert">{launchError}</p>}
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-ring ring-one" /><div className="art-ring ring-two" />
          <div className="art-center"><Activity size={38} /></div>
          <div className="art-chip chip-top"><UserRound size={16} /> Patient</div>
          <div className="art-chip chip-bottom"><Database size={16} /> FHIR R4</div>
        </div>
      </div>

      <div className="section-heading"><div><h2>Application modules</h2><p>Clinical views planned for this SMART application</p></div></div>
      <div className="card-grid">
        <InfoCard icon={UserRound} label="PATIENT" value="Patient context" detail="Demographics and encounter context" />
        <InfoCard icon={Activity} label="OBSERVATIONS" value="Clinical observations" detail="Vitals and laboratory results" />
        <InfoCard icon={FileText} label="REPORTS" value="Diagnostic reports" detail="Clinical and laboratory reports" />
      </div>

      <div className="section-heading server-heading"><div><h2>FHIR server connection</h2><p>Check that AroConnex exposes its FHIR metadata endpoint.</p></div></div>
      <section className="server-panel">
        <div className="server-main">
          <div className="server-icon"><Database size={19} /></div>
          <div className="server-info"><strong>AroConnex FHIR API</strong><span>{appConfig.fhirBaseUrl}</span></div>
        </div>
        <button className="button button-secondary" onClick={runCheck} disabled={checking}>
          <RefreshCw size={15} className={checking ? "spin" : ""} /> {checking ? "Checking..." : "Check connection"}
        </button>
      </section>
      {check && (
        <div className={`check-result ${check.ok ? "success" : "failure"}`} role="status">
          <span className="result-dot" />
          <div><strong>{check.ok ? `FHIR endpoint responded (HTTP ${check.status})` : "FHIR connection check failed"}</strong><p>{check.ok ? `Response received in ${check.elapsedMs} ms. This confirms endpoint reachability, not SMART authorization readiness.` : check.message}</p></div>
        </div>
      )}

      <div className="config-strip">
        <div><span className="config-label">SMART client ID</span><code>{appConfig.clientId}</code></div>
        <div><span className="config-label">Redirect URI</span><code>{appConfig.redirectUri}</code></div>
      </div>
      <div className="footer-note">SMART standalone authorization · <Link to="/patient">Explore patient module <ArrowUpRight size={13} /></Link></div>
    </>
  );
}
