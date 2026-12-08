import { Activity } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import ComingSoon from "../components/ui/ComingSoon";

export default function ObservationsPage() {
  return (
    <>
      <PageHeader title="Observations" description="Vitals, laboratory values and other clinical observations." />
      <div className="empty-state"><div className="empty-icon"><Activity size={27} /></div><h2>Observations will appear here</h2><p>This view will query FHIR Observation resources within the authorized patient context.</p></div>
      <ComingSoon title="Observation search and display" detail="Add patient-scoped FHIR search, category filters, date ranges and clinically readable result values." />
    </>
  );
}