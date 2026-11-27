import { Link } from "react-router";
import studies from "./data/caseStudies.json";
import { graphicWorks } from "./components/graphicWorks";
import { graphicSrcSet, graphicThumbnail } from "./components/graphicImages";
import "./portfolio-collections.css";

const selectedWork = ["76", "25", "27", "57"].map((id) =>
  graphicWorks.find((work) => work.id === id),
);

export default function PortfolioCollections() {
  return (
    <>
      <section className="portfolio-collection study-collection" id="case-studies" aria-labelledby="case-studies-title">
        <div className="collection-heading">
          <h2 id="case-studies-title">Case Studies</h2>
          <p>A closer look at the research, tradeoffs and design decisions behind the work.</p>
        </div>
        <ul className="study-index">
          {studies.map((study) => (
            <li key={study.id}>
              <Link to={`/case-studies/${study.id}`} className="study-index-link">
                <div>
                  <span className="study-category">{study.category}</span>
                  <h3>{study.title}</h3>
                  <p>{study.overview}</p>
                </div>
                <span className="study-action">
                  <span>{study.minutes} min read</span>
                  <strong>Read case study</strong>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="portfolio-collection artwork-collection" id="graphic-design" aria-labelledby="graphic-design-title">
        <div className="collection-heading">
          <h2 id="graphic-design-title">Graphic Design</h2>
          <p>Brand identities, posters and campaigns explored through type, colour and composition.</p>
        </div>
        <ul className="artwork-preview">
          {selectedWork.map((work) => (
            <li key={work.id}>
              <figure>
                <img src={graphicThumbnail(work)} srcSet={graphicSrcSet(work)}
                  sizes="(max-width: 36rem) 44vw, 23vw" width={work.width} height={work.height}
                  alt={work.title} loading="lazy" decoding="async" />
                <figcaption>{work.title}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <Link to="/graphic-design" className="collection-link">Explore all {graphicWorks.length} works</Link>
      </section>
    </>
  );
}
