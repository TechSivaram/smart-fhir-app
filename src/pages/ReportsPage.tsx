import { FileText } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import ComingSoon from "../components/ui/ComingSoon";

export default function ReportsPage() {
  return (
    <>
      <PageHeader title="Diagnostic reports" description="Laboratory and clinical diagnostic reports associated with the active patient." />
      <div className="empty-state"><div className="empty-icon"><FileText size={27} /></div><h2>No reports loaded</h2><p>DiagnosticReport resources will be retrieved after SMART authorization and patient-context resolution.</p></div>
      <ComingSoon title="DiagnosticReport viewer" detail="Display report status, effective date, performer, conclusion and linked Observation results." />
    </>
  );
}