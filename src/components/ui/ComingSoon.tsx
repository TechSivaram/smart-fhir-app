import { Construction } from "lucide-react";

export default function ComingSoon({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="coming-soon">
      <div className="coming-icon"><Construction size={22} /></div>
      <div><strong>{title}</strong><p>{detail}</p></div>
      <span className="tag">Planned</span>
    </div>
  );
}