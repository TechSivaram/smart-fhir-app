import { UserRound } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import ComingSoon from "../components/ui/ComingSoon";

export default function PatientPage() {
  return (
    <>
      <PageHeader title="Patient" description="Patient demographics and EHR-provided launch context." />
      <div className="empty-state"><div className="empty-icon"><UserRound size={27} /></div><h2>No patient context yet</h2><p>Patient context will be populated after a successful SMART launch. The app does not ask users to manually select a patient in an EHR launch.</p></div>
      <ComingSoon title="Patient resource viewer" detail="Read the authorized Patient resource using the patient context returned by the SMART authorization flow." />
    </>
  );
}