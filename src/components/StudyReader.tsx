import { CaseStudyContent } from "./CaseStudyContent"
import { Link, useParams } from "react-router"
import archive from "../data/caseStudies.json"
import featured from "../data/featuredStudies.json"
import useBackNavigation from "./useBackNavigation"

type Study = {
  id: string; title: string; category: string; overview: string; minutes: number;
  legacyId?: string; readingLabel?: string; note?: string; app?: string;
  image?: string; imageAlt?: string; color?: string; pdf: boolean;
}
const studies:Study[]=[
  ...featured.map(study=>({...study,pdf:false})),
  ...archive.map(study=>({...study,pdf:true}))
]

export default function StudyReader() {
  const { studyId } = useParams()
  const goBack = useBackNavigation("/#featured")
  const study = studies.find(item => item.id === studyId || item.legacyId === studyId)
  const next = study ? studies[(studies.indexOf(study) + 1) % studies.length] : undefined
  return <main className="study-reader">
    <a className="reader-skip" href="#study-text">Skip to the text</a>
    <nav className="reader-nav" aria-label="Case study navigation">
      <button type="button" onClick={goBack}>← Back</button>
      <span>Sahil Sahu / Selected thinking</span>
      {study?.pdf && <a className="reader-download" href={`/case-studies/${study.id}.pdf`} download={`${study.id}-sahil-sahu.pdf`}>Download PDF <span aria-hidden="true">↓</span></a>}
    </nav>
    {study ? <>
      <header className="reader-cover">
        <p className="reader-kicker">Field note / {String(studies.indexOf(study) + 1).padStart(2, "0")} · {study.category}</p>
        <h1>{study.title}</h1>
        <p className="reader-deck">{study.overview}</p>
        <div className="reader-byline"><span>Words & work by Sahil Sahu</span><span>{study.readingLabel ?? `${study.minutes} minute read`}</span>{study.app && <a href={study.app} target="_blank" rel="noopener noreferrer">Explore the prototype ↗</a>}</div>
      </header>
      {study.image && <figure className="reader-project-screen">
        <a href={study.image}><img src={study.image} alt={study.imageAlt}/></a>
      </figure>}
      <CaseStudyContent study={study}/>
      {next && <Link className="reader-next" to={`/case-studies/${next.id}`}><span>Next study →</span><h2>{next.title}</h2></Link>}
    </> : <header className="reader-cover"><h1>That chapter isn’t here.</h1><p><Link to="/#featured">Return to projects</Link></p></header>}
  </main>
}
