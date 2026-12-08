import { useEffect, useState } from "react";
import { startEhrLaunch } from "../services/smartAuthorizationService";

export default function LaunchPage() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const iss = params.get("iss");
    const launch = params.get("launch");

    if (!iss || !launch) {
      setError("This EHR launch URL must include both iss and launch parameters.");
      return;
    }

    startEhrLaunch(iss, launch).catch((reason: unknown) => {
      if (!active) return;
      setError(reason instanceof Error ? reason.message : "Unable to start the EHR SMART launch.");
    });

    return () => { active = false; };
  }, []);

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#f5f7fb" }}>
      <section style={{ width: "min(560px, 100%)", background: "white", border: "1px solid #e7ebf2", borderRadius: 16, padding: 32, textAlign: "center" }}>
        <h1 style={{ marginTop: 0 }}>Starting EHR launch</h1>
        {error
          ? <p role="alert" style={{ color: "#b42318" }}>{error}</p>
          : <p role="status">Validating the FHIR issuer and preparing SMART authorization…</p>}
      </section>
    </main>
  );
}
