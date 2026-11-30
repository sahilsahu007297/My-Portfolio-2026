import { useEffect, useRef } from 'react';

import useSeen from "./useSeen";
import "./purpose.css";

export function PersonalStatement() {
  const section=useRef(null);
  const seen=useSeen(section,"0px 0px -20% 0px");
  return <section ref={section} className="personal-statement purpose-harbor" data-phase={seen ? "1" : "0"} aria-label="The purpose of this website">
    <div className="purpose-wordmark" aria-hidden="true">Out of the<strong>Ordinary</strong></div>
    <div className="valley-intro"><div>
      <h2>The point of this website,</h2>
      <p><span>to showcase myself and my</span> <span>love for planes.</span></p>
    </div></div>
  </section>;
}

function ContactHeadline() {
  const letters = useRef(null);
  useEffect(() => {
    let mounted = true;
    function fit() {
      if (!mounted) return;
      const text = letters.current;
      const measure = document.createElement("canvas").getContext("2d");
      measure.font = "100px Display, Impact, sans-serif";
      const ink = measure.measureText(text.textContent);
      text.ownerSVGElement.setAttribute("viewBox", [
        -ink.actualBoundingBoxLeft, -ink.actualBoundingBoxAscent,
        ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight,
        ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent,
      ].join(" "));
    }
    fit();
    document.fonts.load("100px Display").then(fit);
    return () => { mounted = false; };
  }, []);
  return <h2 className="contact-headline" aria-label="Let’s work together">
    <svg aria-hidden="true" preserveAspectRatio="none"><text ref={letters} x="0" y="0">LET’S WORK TOGETHER</text></svg>
  </h2>;
}

export function ContactFooter() {
  return <footer className="contact-final coast-footer" id="contact">
    <div className="coast-film"><img src="/assets/footer-summit.webp" loading="lazy" decoding="async" alt="A lone figure in an orange jacket stands on a ridge surrounded by mountain peaks."/></div>
    <div className="coast-contact">
      <div className="coast-details">
        <span className="coast-signature"><b>SS</b><span aria-hidden="true">/</span>Sahil Sahu</span>
        <span>Have a project in mind?</span>
        <a className="coast-email" href="mailto:sahusahil500@gmail.com">sahusahil500@gmail.com</a>
        <a href="#top">Back to top &#8593;</a>
      </div>
      <ContactHeadline/>
    </div>
  </footer>;
}
