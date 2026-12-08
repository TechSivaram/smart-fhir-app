import type { LucideIcon } from "lucide-react";

type Props = { icon: LucideIcon; label: string; value: string; detail: string };

export default function InfoCard({ icon: Icon, label, value, detail }: Props) {
  return (
    <section className="info-card">
      <div className="info-card-icon"><Icon size={19} /></div>
      <div className="info-card-label">{label}</div>
      <div className="info-card-value">{value}</div>
      <div className="info-card-detail">{detail}</div>
    </section>
  );
}