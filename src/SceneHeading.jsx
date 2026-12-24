import "./scene-heading.css";

export default function SceneHeading({ lead, title, className, children }) {
  return <h2 className={"scene-heading " + className} aria-label={lead + " " + title}>
    <span className="scene-heading-line scene-heading-lead">
      <span className="scene-heading-ink">{lead}</span>
    </span>
    <span className="scene-heading-line scene-heading-main">
      <span className="scene-heading-ink">{title}</span>
    </span>
    {children}
  </h2>;
}
