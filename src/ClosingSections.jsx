import SceneSky from "./SceneSky";
import { useRef } from 'react';

import useSeen from "./useSeen";
import "./purpose.css";
import "./prairie-footer.css";
import resume from "./Sahil-Sahu-Resume-2026.pdf";

export function PersonalStatement() {
  const section=useRef(null);
  const seen=useSeen(section,"0px 0px -20% 0px");
  return <section ref={section} className="personal-statement purpose-harbor" data-phase={seen ? "1" : "0"} aria-label="The purpose of this website">
    <SceneSky/><div className="purpose-wordmark" aria-hidden="true">Out of the<strong>Ordinary</strong></div>
    <div className="valley-intro"><div>
      <h2>The point of this website,</h2>
      <p><span>to showcase myself and my</span> <span>love for planes.</span></p>
    </div></div>
  </section>;
}

const footerLinks = [
  ["Work", [["Featured works","#featured"],["Independent projects","#passion"],["Case studies","#case-studies"],["Graphic design","/graphic-design"]]],
  ["About", [["Introduction","#about"],["How I design","#workflow"],["Industries","#domains"]]],
  ["Resources", [["Resume",resume],["Email me","mailto:sahusahil500@gmail.com"],["Back to top","#top"]]]
];

export function ContactFooter() {
  return <footer className="prairie-footer" id="contact">
    <img className="prairie-print" src="/assets/raptor-prairie.webp" alt="An engraved F-22 flies above a lone rider crossing the prairie." loading="lazy"/>
    <div className="prairie-columns">
      <div className="prairie-brand"><a href="#top"><span aria-hidden="true">&#10022;</span> Sahil Sahu</a>
        <p>Product and graphic designer<br/>based in India.</p></div>
      {footerLinks.map(([title,links])=><nav key={title} aria-label={title+" footer links"}><h2>{title}</h2>
        {links.map(([label,url])=><a key={label} href={url}>{label}</a>)}</nav>)}
      <div className="prairie-contact"><h2>Get in touch</h2><p>Have a project in mind?</p>
        <a href="mailto:sahusahil500@gmail.com">Send an email <span aria-hidden="true">&#8594;</span></a></div>
    </div>
  </footer>;
}
