import { useEffect } from "react";

export default function Detail({ project, back }) {
  const featuredProject = project.kind === "featured";
  const title = featuredProject ? "Featured works" : "Independent projects";
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${project.title} — Sahil Sahu`;
    return () => {
      document.title = previousTitle;
    };
  }, [project]);
  return (
    <main className={`detail ${project.kind}-detail`}>
      <article className="editorial-page">
        <a className="back-link" href={`/#${project.kind}`} onClick={back}>
          ← Back to {title}
        </a>
        <p className="eyebrow">{project.category} · {featuredProject ? "Live project" : "Sample concept"}</p>
        <h1>{project.title}</h1>
        <h2 className="detail-question">{project.headline}</h2>
        <p className="detail-intro">{project.intro}</p>

        <img
          className="detail-cover"
          src={project.thumbnail}
          alt={project.alt}
          width={project.width}
          height={project.height}
        />
        {project.screen && <a href={project.screen} aria-label={`View original ${project.title} screenshot at full size`}>
          <img className="project-original" src={project.screen} alt={`${project.title} original interface screenshot`} loading="lazy" />
        </a>}
        {featuredProject ? (
          <a className="back-link" href={project.url} target="_blank" rel="noreferrer">Visit {project.title}</a>
        ) : (
          <>
            <h2>The question</h2>
            <p>{project.question}</p>
            <h2>The exploration</h2>
            <p>{project.made}</p>
            <div className="artifacts">
              {project.artifacts
                .filter((_, i) => i !== 1)
                .map((artifact) => (
                  <figure key={artifact.title}>
                    <img
                      src={artifact.image}
                      alt={`${project.title} ${artifact.title.toLowerCase()}`}
                      width={1200}
                      height={680}
                      loading="lazy"
                    />
                    <figcaption>{artifact.caption}</figcaption>
                  </figure>
                ))}
            </div>
          </>
        )}
        <a className="back-link" href={`/#${project.kind}`} onClick={back}>
          ← Back to {title}
        </a>
      </article>
    </main>
  );
}
