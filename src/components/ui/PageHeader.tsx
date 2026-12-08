type Props = { eyebrow?: string; title: string; description: string };

export default function PageHeader({ eyebrow = "CLINICAL WORKSPACE", title, description }: Props) {
  return (
    <div className="page-header">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}