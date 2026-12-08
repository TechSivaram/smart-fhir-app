import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { completeAuthorizationCallback, getStoredLaunchContext, type SmartTokenResponse } from "../services/smartAuthorizationService";

export default function CallbackPlaceholderPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"processing" | "success" | "error">("processing");
  const [message, setMessage] = useState("Validating authorization response and exchanging the code.");
  const [token, setToken] = useState<SmartTokenResponse | null>(null);

  useEffect(() => {
    let active = true;
    completeAuthorizationCallback(window.location.search)
      .then((result) => {
        if (!active) return;
        setToken(result);
        setStatus("success");
        setMessage("Authorization completed. Opening the patient workspace…");
        const context = getStoredLaunchContext();
        const target = context?.patientId ? `/patient/${encodeURIComponent(context.patientId)}` : "/patient";
        window.history.replaceState({}, document.title, window.location.pathname);
        navigate(target, { replace: true });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "SMART authorization callback failed.");
      });
    return () => { active = false; };
  }, [navigate]);

  return (
    <>
      <PageHeader eyebrow="SMART AUTHORIZATION" title="Authorization callback" description="Processing the OAuth 2.0 authorization response." />
      <div className="empty-state">
        <div className="empty-icon"><KeyRound size={27} /></div>
        <h2>{status === "processing" ? "Completing authorization" : status === "success" ? "Authorization successful" : "Authorization failed"}</h2>
        <p role={status === "error" ? "alert" : "status"}>{message}</p>
        {token && <p>Granted scope: {token.scope || "Not returned"}{token.patient ? ` · Patient context: ${token.patient}` : " · No patient context returned"}</p>}
      </div>
    </>
  );
}
