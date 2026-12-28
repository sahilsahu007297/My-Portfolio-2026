import SceneSky from "./SceneSky";
import { useRef } from 'react';

import useSeen from "./useSeen";
import "./purpose.css";
import "./prairie-footer.css";
import resume from "./Sahil-Sahu-Resume-1.pdf";

export function PersonalStatement() {
  const section=useRef(null);
  const seen=useSeen(section,"0px 0px -20% 0px");
  return <section ref={section} className="personal-statement purpose-harbor" data-phase={seen ? "1" : "0"} aria-label="The purpose of this website">
    <SceneSky/><div className="purpose-wordmark" aria-hidden="true">Out of the<strong>Ordinary</strong></div>
    <div className="valley-intro"><div>
      <h2>I design like I fly: check everything twice, then trust the plan.</h2>
      <p><span>(Planes are my other obsession, so you’re in my hangar.)</span></p>
    </div></div>
  </section>;
}

const footerLinks = [
  ["Work", [["Flight log","#featured"],["Test flights","#passion"],["The full story","#case-studies"],["The visual hangar","/graphic-design"]]],
  ["About", [["Introduction","#about"],["How I design","#workflow"],["Where I fly","#domains"]]],
  ["Resources", [["Resume",resume],["Email me","mailto:sahusahil500@gmail.com"],["Back to top","#top"]]]
];

export function ContactFooter() {
  return <footer className="prairie-footer" id="contact">
    <img className="prairie-print" src="/assets/raptor-prairie.webp" alt="An engraved F-22 flies above a lone rider crossing the prairie." loading="lazy"/>
    <div className="prairie-columns">
      <div className="prairie-brand"><a href="#top"><span aria-hidden="true">&#10022;</span> Sahil Sahu</a>
        <p>Product designer and UX researcher<br/>based in India.</p></div>
      {footerLinks.map(([title,links])=><nav key={title} aria-label={title+" footer links"}><h2>{title}</h2>
        {links.map(([label,url])=><a key={label} href={url}>{label}</a>)}</nav>)}
      <div className="prairie-contact"><h2>Get in touch</h2><p>Have a project in mind?</p>
        <a href="mailto:sahusahil500@gmail.com">Send an email <span aria-hidden="true">&#8594;</span></a></div>
    </div>
  </footer>;
}
