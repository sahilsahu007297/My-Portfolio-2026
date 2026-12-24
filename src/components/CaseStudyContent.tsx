import { useEffect, useState, type CSSProperties } from "react"
import "./CaseStudyReader.css"

function inline(text:string){
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https:\/\/[^)]+\))/g).map((part,index)=>{
    if(part.startsWith("**")&&part.endsWith("**"))return <strong key={index}>{part.slice(2,-2)}</strong>
    if(part.startsWith("*")&&part.endsWith("*"))return <em key={index}>{part.slice(1,-1)}</em>
    const link=part.match(/^\[([^\]]+)\]\((https:\/\/[^)]+)\)$/)
    return link?<a key={index} href={link[2]}>{link[1]}</a>:part
  })
}

type Block = { type: "paragraph"; style: string; text: string } | { type: "table"; rows: string[][] }

export function CaseStudyContent({study}: {study: {id: string; title: string; note?: string; color?: string; pdf?: boolean}}) {
  const [content, setContent] = useState<{ id: string; blocks: Block[] } | null>(null)
  const [error, setError] = useState(false)
  const blocks = content?.id === study?.id ? content?.blocks : undefined
  const accentStyle: CSSProperties & { "--study-accent": string } = {
    "--study-accent": study.color ?? "#a26032",
  }
  useEffect(() => {
    setError(false)
    if (!study) return
    const controller = new AbortController()
    const previousTitle = document.title
    document.title = `${study.title} — Sahil Sahu`
    fetch(`/case-studies/${study.id}.json`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error("Study unavailable"); return response.json() })
      .then(data => { if (!controller.signal.aborted) setContent({ id: study.id, blocks: data.blocks }) })
      .catch(err => { if (err.name !== "AbortError") setError(true) })
    return () => { controller.abort(); document.title = previousTitle }
  }, [study?.id])
  return <div className="reader-layout">
        <article id="study-text" className="reader-text" tabIndex={-1}
          style={accentStyle}>
          {study.note && <p className="reader-note"><strong>A note on this study</strong>{study.note}</p>}
          {error ? <p role="alert">This study could not be loaded. <button onClick={() => window.location.reload()}>Try again</button></p> : !blocks ? <p role="status">Opening the study…</p> : blocks.map((block, index) => {
            if (block.type === "table") return <div className="reader-table" key={index} tabIndex={0} role="region" aria-label="Case study table, scroll horizontally for more columns"><table><thead><tr>{block.rows[0]?.map((cell, i) => <th key={i} scope="col">{inline(cell)}</th>)}</tr></thead><tbody>{block.rows.slice(1).map((row, r) => <tr key={r}>{row.map((cell, c) => <td key={c}>{inline(cell)}</td>)}</tr>)}</tbody></table></div>
            if (!block.text.trim()) return null
            const id = `chapter-${index}`
            if (block.style === "Heading1") return <h2 id={id} key={index}>{inline(block.text)}</h2>
            if (block.style === "Heading2") return <h3 id={id} key={index}>{inline(block.text)}</h3>
            if (block.style === "Heading3") return <h4 id={id} key={index}>{inline(block.text)}</h4>
            return <p className={block.style === "ListParagraph" ? "reader-list-item" : block.style === "Title" ? "reader-original-title" : undefined} key={index}>{inline(block.text)}</p>
          })}
          {blocks && study.pdf && <footer className="reader-end"><span>End of field note / Sahil Sahu</span><a href={`/case-studies/${study.id}.pdf`} download>Keep a PDF copy ↓</a></footer>}
        </article>
      </div>
}
