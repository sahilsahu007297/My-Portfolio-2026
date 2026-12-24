import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import resume from "./Sahil-Sahu-Resume-1.pdf";
import "./hero-navigation.css";

export default function HeroNavigation({ links, loading }) {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const disclosure = useRef(null);

  useEffect(() => {
    let pivot = Math.max(0, window.scrollY);
    let collapsed = pivot > 44;
    let frame = 0;
    setCompact(collapsed);

    function update() {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      pivot = collapsed ? Math.max(y, pivot) : Math.min(y, pivot);
      const next = y > 44 && (collapsed ? pivot - y < 12 : y - pivot >= 16);
      if (next === collapsed) return;
      collapsed = next;
      pivot = y;
      setCompact(next);
      if (next) setOpen(false);
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!header.current.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      setOpen(false);
      disclosure.current.focus();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function sectionLinks() {
    return <>
      {links.map(([name, section]) => (
        <Link key={section} to={"/sections/" + section} onClick={() => setOpen(false)}>{name}</Link>
      ))}
      <a href={resume} download>Résumé <span aria-hidden="true">↓</span></a>
    </>;
  }

  return <header ref={header} className="hero-nav" data-compact={compact} hidden={loading}>
    <nav className="hero-nav-pill" aria-label="Portfolio navigation">
      <Link to="/#top" className="hero-nav-name" onClick={() => setOpen(false)}>
        <span className="hero-nav-mark" aria-hidden="true"/>Sahil Sahu
      </Link>
      <div className="hero-nav-middle" inert={compact} aria-hidden={compact}>
        <div className="hero-nav-links">{sectionLinks()}</div>
        <button ref={disclosure} className="hero-nav-toggle" type="button" aria-controls="hero-nav-menu"
          aria-expanded={open} onClick={() => setOpen(!open)}>
          Menu <span aria-hidden="true"/>
        </button>
      </div>
      <Link to="/#contact" className="hero-nav-contact" onClick={() => setOpen(false)}>
        Contact me <span aria-hidden="true">↗</span>
      </Link>
    </nav>
    <div id="hero-nav-menu" className="hero-nav-menu" hidden={!open}>{sectionLinks()}</div>
  </header>;
}
