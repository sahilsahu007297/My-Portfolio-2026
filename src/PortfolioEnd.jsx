import { useRef } from "react";
import { useUpcomingMedia } from "./useUpcomingMedia";
import { Link } from "react-router";
import resume from "./Sahil-Sahu-Resume-1.pdf";
import "./portfolio-end.css";
import FooterFluidCursor from "./components/FooterFluidCursor";

const services = [
  ["Product design", ["User flows", "Wireframing", "Interactive prototyping", "Design systems"]],
  ["UX research", ["User interviews", "Journey mapping", "Usability testing", "Research synthesis"]],
  ["Design strategy", ["Competitive analysis", "Problem framing", "Feature prioritization", "Concept testing"]],
  ["Visual design", ["Visual identity", "Typography", "Layout and composition", "Poster design"]],
];

export function ServicesShowcase({ flyover = false }) {
  return <section className="portfolio-services" data-flyover={flyover || undefined} aria-labelledby="services-title">
    <span id="services" aria-hidden="true"/>
    {flyover && <>
    <div className="services-atmosphere" aria-hidden="true"/>
    <div className="services-wipe" aria-hidden="true"/>
    <div className="services-flyover" aria-hidden="true">
      <img src="/assets/c17-overhead.png" alt="" width="1536" height="1024" loading="lazy" decoding="async"/>
    </div>
    </>}
    <div className="services-content">
      <h2 id="services-title">
        <span>Services</span>{" "}
        <span>&amp; design</span>{" "}
        <span>skills</span>
      </h2>
      <ul className="services-list">
        {services.map(([name, skills]) => (
          <li className="service-row" key={name}>
            <h3>{name}</h3>
            <ul aria-label={name + " skills"}>
              {skills.map(skill => <li key={skill}>{skill}</li>)}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  </section>;
}

function FooterContent({ email }) {
  return <>
    <div className="footer-card">
      <div className="footer-intro">
        <p className="footer-name">Sahil Sahu</p>
        <p>Product designer and UX researcher based in India.</p>
      </div>
      <nav className="footer-nav" aria-label="Explore the portfolio"><strong>Work</strong>
        <Link to="/#featured">Projects</Link>
        <Link to="/#workflow">Process</Link>
        <Link to="/graphic-design">Graphic design</Link>
      </nav>
      <nav className="footer-nav" aria-label="About and services"><strong>Studio</strong>
        <Link to="/#about">About</Link>
        <Link to="/#services">Services</Link>
      </nav>
      <div className="footer-nav"><strong>Connect</strong>
        <a href={email}>Email me &#8599;</a>
        <a href="https://www.linkedin.com/in/sahil-sahu-03b2301b2/" target="_blank" rel="noopener noreferrer">LinkedIn &#8599;</a>
        <a href={resume} download>Download r&eacute;sum&eacute; &#8595;</a>
        <a href="#top">Back to top &#8593;</a>
      </div>
    </div>
    <div className="footer-signoff">
      <h2><a href={email}>Let&rsquo;s make it <span className="footer-last-word">happen<span aria-hidden="true">&#8599;</span></span></a></h2>
    </div>
  </>;
}

const footerMedia=["/dune.webp"];

export function PortfolioFooter({ email }) {
  const footer=useRef(null);
  useUpcomingMedia(footer,footerMedia);
  return <footer id="contact" ref={footer} className="portfolio-footer">
    <FooterContent email={email}/>
    <FooterFluidCursor><FooterContent email={email}/></FooterFluidCursor>
  </footer>;
}
